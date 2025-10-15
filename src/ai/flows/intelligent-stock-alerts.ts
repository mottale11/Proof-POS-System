'use server';

/**
 * @fileOverview A flow that checks for unexpected stock variances and alerts the manager.
 *
 * - checkStockVariance - Checks if there is an unexpected variance in the stock quantity of an item.
 * - StockVarianceInput - The input type for the checkStockVariance function.
 * - StockVarianceOutput - The return type for the checkStockVariance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StockVarianceInputSchema = z.object({
  itemName: z.string().describe('The name of the item to check.'),
  expectedQuantity: z.number().describe('The expected quantity of the item.'),
  actualQuantity: z.number().describe('The actual quantity of the item.'),
  varianceThreshold: z.number().describe('The percentage variance threshold to trigger an alert.'),
});
export type StockVarianceInput = z.infer<typeof StockVarianceInputSchema>;

const StockVarianceOutputSchema = z.object({
  hasVariance: z.boolean().describe('Whether the variance exceeds the threshold.'),
  variancePercentage: z.number().describe('The percentage of the variance.'),
  alertMessage: z.string().optional().describe('A message to alert the manager about the variance.'),
});
export type StockVarianceOutput = z.infer<typeof StockVarianceOutputSchema>;

export async function checkStockVariance(input: StockVarianceInput): Promise<StockVarianceOutput> {
  return stockVarianceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'stockVariancePrompt',
  input: {schema: StockVarianceInputSchema},
  output: {schema: StockVarianceOutputSchema},
  prompt: `You are an AI assistant helping a store manager monitor inventory.

  You will receive information about an item's expected quantity, actual quantity, and a variance threshold.
  Your task is to determine if the difference between the expected and actual quantities exceeds the given variance threshold.
  If it does, generate an alert message for the manager.

  Item Name: {{{itemName}}}
  Expected Quantity: {{{expectedQuantity}}}
  Actual Quantity: {{{actualQuantity}}}
  Variance Threshold: {{{varianceThreshold}}}%

  Consider these points when determining if a variance is unexpected:
  - Significant discrepancies between expected and actual quantities.
  - Discrepancies exceeding the defined variance threshold.

  Based on the above, determine if there is a significant variance and generate an appropriate alert message.
  If there is no significant variance, return hasVariance as false and leave alertMessage empty.
  `,
});

const stockVarianceFlow = ai.defineFlow(
  {
    name: 'stockVarianceFlow',
    inputSchema: StockVarianceInputSchema,
    outputSchema: StockVarianceOutputSchema,
  },
  async input => {
    const variancePercentage = Math.abs((input.expectedQuantity - input.actualQuantity) / input.expectedQuantity) * 100;
    const hasVariance = variancePercentage > input.varianceThreshold;

    let alertMessage = '';
    if (hasVariance) {
      alertMessage = `WARNING: Significant stock variance detected for ${input.itemName}. Expected quantity: ${input.expectedQuantity}, Actual quantity: ${input.actualQuantity}. Variance: ${variancePercentage.toFixed(2)}%. Please investigate immediately.`;
    }

    return {
      hasVariance,
      variancePercentage,
      alertMessage: alertMessage,
    };
  }
);
