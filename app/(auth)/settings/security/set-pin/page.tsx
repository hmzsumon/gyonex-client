/* ── SetPinPage: create or change 6-digit PIN (OTP-gated) ─────────────── */
"use client";

import SecurityVerifyDrawer from "@/components/security/SecurityVerifyDrawer";
import {
  useSetSecurityPinMutation,
} from "@/redux/features/auth/authApi";
import { fetchBaseQueryError } from "@/redux/services/helpers";
import { useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

/* ────────── helper: only keep 0-9 and max 6 ────────── */
const onlySixDigits = (v: string) => v.replace(/\D/g, "").slice(0, 6);

export default function SetPinPage() {
  const { user } = useSelector((state: any) => state.auth);
  const hasPin = !!user?.hasSecurityPin;
  const [recovery,setRecovery]=useState(false);

  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  const [setSecurityPin, { isLoading }] = useSetSecurityPinMutation();

  /* ────────── OTP Drawer state ────────── */
  const [verifyOpen, setVerifyOpen] = useState(false);

  /* ────────── pending payload (submit-after-verify) ────────── */
  const [pendingPayload, setPendingPayload] = useState<{
    newPin: string;
    oldPin?: string; resetPin?:boolean;
  } | null>(null);

  /* ────────── form submit: validate → open OTP drawer ────────── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.email) {
      return toast.error("Your account email is required for verification.");
    }

    // current PIN needed only if changing
    if (hasPin && !recovery && currentPin.length !== 6) {
      return toast.error("Enter your current 6-digit PIN");
    }
    if (newPin.length !== 6) {
      return toast.error("New PIN must be exactly 6 digits");
    }
    if (newPin !== confirmPin) {
      return toast.error("New PIN and confirm PIN do not match");
    }

    // Defer actual API call until OTP verified
    const payload: { newPin: string; oldPin?: string; resetPin?:boolean } = { newPin };
    if (hasPin && !recovery) payload.oldPin = currentPin;
    if(recovery)payload.resetPin=true;

    setPendingPayload(payload);
    setVerifyOpen(true);
  };

  /* ────────── after OTP verified → call API then reset ────────── */
  const handleVerified = async () => {
    if (!pendingPayload) {
      toast.error("Nothing to submit. Please try again.");
      return;
    }
    try {
      const res = await setSecurityPin(pendingPayload).unwrap();
      toast.success(res?.message || (hasPin ? "PIN changed" : "PIN set"));

      // reset form
      setCurrentPin("");
      setRecovery(false);
      setNewPin("");
      setConfirmPin("");
    } catch (err: any) {
      const msg =
        err?.data?.message || err?.data?.error || "Unable to update PIN";
      toast.error(msg);
    } finally {
      setPendingPayload(null);
      setVerifyOpen(false);
    }
  };

  /* ────────── cancel OTP → just close & keep form as-is ────────── */
  const handleCancelVerify = () => {
    setVerifyOpen(false);
    setPendingPayload(null);
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="mx-auto max-w-md space-y-4">
        <h1 className="text-3xl font-extrabold">
          {recovery ? "Reset PIN" : hasPin ? "Change PIN" : "Set New PIN"}
        </h1>

        {/* ── current PIN (only if changing) ────────── */}
        {hasPin && !recovery && (
          <label className="block text-sm">
            <span className="text-neutral-400">Current PIN</span>
            <input
              inputMode="numeric"
              pattern="\d*"
              maxLength={6}
              value={currentPin}
              onChange={(e) => setCurrentPin(onlySixDigits(e.target.value))}
              className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-600/40"
              placeholder="••••••"
            />
            <button type="button" className="mt-3 block text-sm underline" onClick={()=>{setRecovery(true);setCurrentPin("")}}>Forgot PIN? Reset by email</button>
          </label>
        )}

        {recovery && <div className="text-sm text-neutral-300">Enter a new PIN and verify it with your email code. Other sessions will expire. <button className="underline" type="button" onClick={()=>setRecovery(false)}>Cancel reset</button></div>}
        {/* ── new PIN ────────── */}
        <label className="block text-sm">
          <span className="text-neutral-400">New PIN (6 digits)</span>
          <input
            inputMode="numeric"
            pattern="\d*"
            maxLength={6}
            value={newPin}
            onChange={(e) => setNewPin(onlySixDigits(e.target.value))}
            className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-600/40"
            placeholder="••••••"
          />
        </label>

        {/* ── confirm PIN ────────── */}
        <label className="block text-sm">
          <span className="text-neutral-400">Confirm New PIN</span>
          <input
            inputMode="numeric"
            pattern="\d*"
            maxLength={6}
            value={confirmPin}
            onChange={(e) => setConfirmPin(onlySixDigits(e.target.value))}
            className="mt-1 w-full rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-600/40"
            placeholder="••••••"
          />
        </label>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          {isLoading ? "Saving…" : hasPin ? "Change PIN" : "Save PIN"}
        </button>

        {/* ── small help ────────── */}
        <p className="text-xs text-neutral-500">
          PIN must be exactly 6 digits. Numbers only.
        </p>
      </form>

      {/* ── OTP Drawer (opens after local validation) ────────── */}
      <SecurityVerifyDrawer
        open={verifyOpen}
        setOpen={setVerifyOpen}
        email={user?.email}
        context={recovery?"reset_pin":"set_new_pin"}
        onVerified={handleVerified}
        onCancel={handleCancelVerify}
        autoSendOnOpen={true}
        title="Set New PIN"
      />
    </div>
  );
}
