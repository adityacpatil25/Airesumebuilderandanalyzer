import Groq from 'groq-sdk'
import ApiError from '../utils/ApiError.js'

let client

const getClient = () => {
  if (!process.env.GROQ_API_KEY) {
    throw new ApiError(500, 'GROQ_API_KEY is missing in .env')
  }
  if (!client) client = new Groq({ apiKey: process.env.GROQ_API_KEY })
  return client
}

const getModel = () => process.env.GROQ_MODEL || 'llama-3.3-70b-versatile'

// Plain text answer
export const askLLM = async ({
  system = 'You are a helpful assistant.',
  prompt,
  temperature = 0.4,
  maxTokens = 1500,
}) => {
  try {
    const res = await getClient().chat.completions.create({
      model: getModel(),
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      temperature,
      max_tokens: maxTokens,
    })
    return res.choices[0]?.message?.content?.trim() || ''
  } catch (err) {
    console.error('LLM error:', err.message)
    throw new ApiError(502, 'AI service failed, please try again')
  }
}

// Answer returned as a JavaScript object (the prompt must ask for JSON)
export const askLLMJson = async ({
  system = 'You are a helpful assistant. Respond only with valid JSON.',
  prompt,
  temperature = 0.3,
  maxTokens = 2000,
}) => {
  let text
  try {
    const res = await getClient().chat.completions.create({
      model: getModel(),
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
      temperature,
      max_tokens: maxTokens,
      response_format: { type: 'json_object' },
    })
    text = res.choices[0]?.message?.content || ''
  } catch (err) {
    console.error('LLM error:', err.message)
    throw new ApiError(502, 'AI service failed, please try again')
  }

  try {
    return JSON.parse(text.replace(/```json|```/g, '').trim())
  } catch {
    console.error('Bad JSON from LLM:', text)
    throw new ApiError(502, 'AI returned an invalid response, please try again')
  }
}