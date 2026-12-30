import { apiSlice } from "@/redux/features/api/apiSlice";

export type Rule = {
  name: string;
  direct: number;
  investment: number;
  generations: number;
  team: number;
  volume: number;
  salary: number;
};
export type Config = { version: number; rules: Rule[] };
export type SalaryProgress = Rule & {
  directCount: number;
  invested: number;
  members: number;
  total: number;
  eligible: boolean;
};
export type SalarySummary = {
  month: string;
  rules: SalaryProgress[];
  paid: { month: string; amount: number; rankAtMonth: string; paidAt: string } | null;
};

export const salaryApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    mySalaryProgress: builder.query<SalarySummary, void>({
      query: () => "/rank-salary/me",
      keepUnusedDataFor: 0,
    }),
    salaryRules: builder.query<Config, void>({
      query: () => "/rank-salary",
      keepUnusedDataFor: 0,
    }),
  }),
});
