import fetch from "node-fetch"
import { generateSystemPrompt } from "./personaHelper"

export const generateAIResponse = async (chats, userId) => {
  try {
    const systemPrompt = await generateSystemPrompt(userId)
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROK_API_KEY}`
      },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: chats }
        ],
        model: "grok-2-latest",
        stream: false,
        temperature: 0.9
      })
    })
    const completion = await res.json()
    return JSON.parse(completion.choices[0].message.content)
  } catch (e) {
    console.log(e)
  }
}
