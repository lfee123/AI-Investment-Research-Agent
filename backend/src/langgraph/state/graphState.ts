import { StateGraph, Annotation } from "@langchain/langgraph";

export const GraphState = Annotation.Root({
  ticker: Annotation<string>(),
  user_request: Annotation<string>(),
  plan: Annotation<Record<string, any>>({ reducer: (a, b) => b, default: () => ({}) }),
  debate_iteration: Annotation<number>({ reducer: (a, b) => a + b, default: () => 0 }),
  errors: Annotation<string[]>({ reducer: (a, b) => a.concat(b), default: () => [] }),
  
  research_data: Annotation<Record<string, any>>({ reducer: (a, b) => b, default: () => ({}) }),
  financial_metrics: Annotation<Record<string, any>>({ reducer: (a, b) => b, default: () => ({}) }),
  news_data: Annotation<any[]>({ reducer: (a, b) => b, default: () => [] }),
  
  sentiment: Annotation<Record<string, any>>({ reducer: (a, b) => b, default: () => ({}) }),
  competitor_data: Annotation<Record<string, any>>({ reducer: (a, b) => b, default: () => ({}) }),
  valuation: Annotation<Record<string, any>>({ reducer: (a, b) => b, default: () => ({}) }),
  risk_matrix: Annotation<Record<string, any>>({ reducer: (a, b) => b, default: () => ({}) }),
  
  bull_thesis: Annotation<string>({ reducer: (a, b) => b, default: () => "" }),
  bear_thesis: Annotation<string>({ reducer: (a, b) => b, default: () => "" }),
  red_team_critique: Annotation<string>({ reducer: (a, b) => b, default: () => "" }),
  debate_status: Annotation<string>({ reducer: (a, b) => b, default: () => "iterate" }),
  
  final_verdict: Annotation<Record<string, any>>({ reducer: (a, b) => b, default: () => ({}) }),
  memo: Annotation<string>({ reducer: (a, b) => b, default: () => "" })
});

export type IGraphState = typeof GraphState.State;
