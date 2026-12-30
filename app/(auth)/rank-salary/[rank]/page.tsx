"use client";

import SalaryProgressView from "@/components/rank/SalaryProgress";
import { useParams } from "next/navigation";

export default function SalaryDetails() {
  const { rank } = useParams<{ rank: string }>();
  return <SalaryProgressView rank={rank} />;
}
