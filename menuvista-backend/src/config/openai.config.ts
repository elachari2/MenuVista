/** Configuration OpenAI — utilisée dès le Sprint 2 (structuration LLM). */
export const openaiConfig = () => ({
  apiKey: process.env.OPENAI_API_KEY || '',
  model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  temperature: 0.3,
  maxTokens: 1000,
});
