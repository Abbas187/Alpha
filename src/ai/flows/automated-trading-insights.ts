'use server';
/**
 * @fileOverview An AI agent that provides insights, recommendations, and identifies financial risks based on trading data.
 *
 * - automatedTradingInsights - A function that handles the generation of trading insights.
 * - AutomatedTradingInsightsInput - The input type for the automatedTradingInsights function.
 * - AutomatedTradingInsightsOutput - The return type for the automatedTradingInsights function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomatedTradingInsightsInputSchema = z.object({
  dailyData: z
    .array(
      z.object({
        date: z.string().describe('The date of the daily trading summary (YYYY-MM-DD).'),
        totalFees: z.number().describe('Total trading fees incurred on this day.'),
        totalIncome: z.number().describe('Total trading income generated on this day.'),
      })
    )
    .describe('An array of daily trading summaries.'),
  monthlyData: z
    .array(
      z.object({
        month: z.string().describe('The month of the monthly trading summary (YYYY-MM).'),
        totalFees: z.number().describe('Total trading fees incurred during this month.'),
        totalIncome: z.number().describe('Total trading income generated during this month.'),
      })
    )
    .describe('An array of monthly trading summaries.'),
});
export type AutomatedTradingInsightsInput = z.infer<
  typeof AutomatedTradingInsightsInputSchema
>;

const AutomatedTradingInsightsOutputSchema = z.object({
  insights: z
    .string()
    .describe(
      'A summary of observed spending patterns, profitability trends, and significant anomalies.'
    ),
  recommendations: z
    .string()
    .describe('Concrete, actionable advice to optimize trading strategy and improve profitability.'),
  financialRisks: z
    .string()
    .describe('Identified potential financial risks based on the data.'),
});
export type AutomatedTradingInsightsOutput = z.infer<
  typeof AutomatedTradingInsightsOutputSchema
>;

export async function automatedTradingInsights(
  input: AutomatedTradingInsightsInput
): Promise<AutomatedTradingInsightsOutput> {
  return automatedTradingInsightsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automatedTradingInsightsPrompt',
  input: {schema: AutomatedTradingInsightsInputSchema},
  output: {schema: AutomatedTradingInsightsOutputSchema},
  prompt: `You are an expert financial analyst specializing in cryptocurrency trading and risk management.
Your task is to analyze the provided trading data (daily and monthly fees and income) and generate actionable insights, recommendations, and identify potential financial risks for a trading enthusiast.

---
**Daily Trading Data:**
{{#if dailyData}}
{{#each dailyData}}
Date: {{{date}}}
Total Fees: {{{totalFees}}}
Total Income: {{{totalIncome}}}
---
{{/each}}
{{else}}
No daily data provided.
{{/if}}

**Monthly Trading Data:**
{{#if monthlyData}}
{{#each monthlyData}}
Month: {{{month}}}
Total Fees: {{{totalFees}}}
Total Income: {{{totalIncome}}}
---
{{/each}}
{{else}}
No monthly data provided.
{{/if}}

Please provide your analysis in the following structured format:

**Insights:**
[Provide a summary of observed spending patterns, profitability trends, and significant anomalies.]

**Recommendations:**
[Offer concrete, actionable advice to optimize trading strategy and improve profitability.]

**Financial Risks Identified:**
[Highlight any potential financial risks based on the data, such as inconsistent profitability, high fee-to-income ratio, or volatile daily performance.]`,
});

const automatedTradingInsightsFlow = ai.defineFlow(
  {
    name: 'automatedTradingInsightsFlow',
    inputSchema: AutomatedTradingInsightsInputSchema,
    outputSchema: AutomatedTradingInsightsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
