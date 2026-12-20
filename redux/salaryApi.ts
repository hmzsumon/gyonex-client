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
export const salaryApi = apiSlice.injectEndpoints({
  endpoints: builder => ({
    salaryRules: builder.query<Config, void>({
      query: () => "/rank-salary",
      keepUnusedDataFor: 0,
    }),
  }),
});
