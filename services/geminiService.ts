import { GoogleGenAI } from "@google/genai";
import { ProductData, FinancialSnapshot } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found in environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeProductProfitability = async (
  product: ProductData,
  snapshot: FinancialSnapshot
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Analysis unavailable: API Key missing.";

  const prompt = `
    You are a Senior Business Partner chatting with the boss (me). We are running a high-volume e-commerce business in Malaysia.
    
    Your goal: Help me make more money. Be direct, professional, and concise.
    
    **Strict Tone Rules:**
    1. NEVER use robotic phrases like "As an AI," "Based on the data," "The analysis indicates," or "In conclusion."
    2. Speak like a human expert. Use short sentences.
    3. If the margin is bad, say it plainly. If it's good, say "Good job, but watch out for X."
    
    **Context:**
    Product: ${product.name}
    Selling Price: RM ${product.sellingPrice}
    Monthly Volume: ${product.monthlyVolume} units
    
    **Financials:**
    - Gross Profit: RM ${snapshot.grossProfit.toFixed(2)} / unit
    - Net Margin: ${snapshot.netMargin.toFixed(2)}%
    - Cost Breakdown: ${JSON.stringify(snapshot.breakdown)}
    
    **Output Requirement:**
    1. **The Verdict:** One sentence summary of the product's health.
    2. **Profit Leak:** Identify exactly where I am losing the most money (e.g., "Your ads are eating 40% of the pie").
    3. **Action Plan:** Give me 2 specific moves to increase the margin by 3-5%. (e.g., "Negotiate RM 2.00 off manufacturing" or "Kill ads with ROAS < 2.5").

    Format with Markdown. Keep it under 150 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } 
      }
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "Connection error. Try again.";
  }
};