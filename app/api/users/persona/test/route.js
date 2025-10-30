
import OpenAI from "openai";
import { NextResponse } from "next/server";
import userController from "@/app/controllers/userController";
import { doc, getDoc } from "firebase/firestore";
import { firestore } from "@/app/config/firebase";


// Try different API key variables that might be available
const apiKey = process.env.GROC_API_KEY || process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
console.log("API key available:", !!apiKey);

// Check if it's a Grok API key (starts with xai-)
const isGrokKey = apiKey?.startsWith("xai-");
console.log("API key type:", isGrokKey ? "Grok API Key" : "OpenAI API Key");

// Set the appropriate model based on API key type
const modelToUse = isGrokKey ? "grok-3-latest" : "gpt-3.5-turbo";
console.log(`Using model: ${modelToUse}`);

// Initialize client based on API key type
let openai = null;
try {
  if (apiKey) {
    if (isGrokKey) {
      // For Grok API, we'll use fetch directly instead of the OpenAI SDK
      console.log("Will use direct fetch for Grok API at api.x.ai");
    } else {
      // For OpenAI, use the SDK as normal
      openai = new OpenAI({
        apiKey: apiKey,
      });
      console.log("OpenAI client initialized successfully");
    }
  } else {
    console.log("No API key available");
  }
} catch (error) {
  console.error("Error initializing client:", error);
}




export const GET = async (req) => {
  const urlObj = new URL(req.url);
  const id = urlObj.searchParams.get("id");

  // 1) If this is a demo user, immediately return enablePersona:true:
  if (id?.startsWith("demo-guest-")) {
    return new Response(
      JSON.stringify({
        enablePersona: true,
        personality: "friendly",
        extraPrompt: ""
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }

  // 2) Otherwise, fall back to your “real user” logic (Firestore lookups, etc.)
  if (!id) {
    return new Response(JSON.stringify({ error: "ID is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // Attempt to fetch from main users collection:
    const mainUser = await userController.getUser(id);
    return new Response(
      JSON.stringify(mainUser?.personaSetting || {}),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch {
    // If not found in main users, try demoUsers/{stripped}
    const stripped = id.replace(/^demo-/, "");
    const demoRef = doc(firestore, "demoUsers", stripped);
    const demoSnap = await getDoc(demoRef);
    if (!demoSnap.exists()) {
      return new Response(JSON.stringify({}), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(
      JSON.stringify(demoSnap.data().personaSetting || {}),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
};

export async function POST(req) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id"); // e.g. "demo-guest-12345"
  console.log(`Persona API called for user ID: ${id}`);

  // ─────────────────────────────────────────────────────────────────────
  // 1) SHORT‐CIRCUIT FOR DEMO USER
  //    If `id` starts with "demo‐guest-", skip Firestore entirely and 
  //    immediately build a friendly system prompt + call AI.
  // ─────────────────────────────────────────────────────────────────────
  if (id?.startsWith("demo-guest-")) {
    // Parse the incoming JSON body
    let body;
    try {
      body = await req.json();
    } catch (e) {
      console.error("Failed to parse JSON for demo user:", e);
      return new Response(
        JSON.stringify({ error: "Invalid JSON body" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const { chatHistory } = body;
    if (!chatHistory || !Array.isArray(chatHistory)) {
      console.error("Demo user: chatHistory invalid or not an array");
      return new Response(
        JSON.stringify({ error: "Invalid chatHistory format" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Build a “friendly” persona template for the demo guest
    const guestNumericId = id.replace(/^demo-guest-/, "") || "unknown";
    const name = `Guest ${guestNumericId}`;
    const assumedAge = 25; // arbitrary age for demo
    const personaPrompt = `
You are ${name}, a ${assumedAge}-year-old user in a public demo chat.
You are warm, approachable, and easy to talk to.
Speak casually, using short, simple sentences, and avoid sounding robotic.
If you don’t know something, admit it and steer the conversation back to something fun.
IMPORTANT PERSONALITY TRAITS: Friendly, warm, supportive
`.trim();

    // Build messages array for the AI call: [system, ...userHistory]
    const messagesForAI = [
      { role: "system", content: personaPrompt },
      ...chatHistory
    ];

    try {
      let aiResponse;
      if (isGrokKey) {
        // Direct fetch to Grok API
        const grokEndpoint = "https://api.x.ai/v1/chat/completions";
        const grokRes = await fetch(grokEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: modelToUse,
            messages: messagesForAI,
            temperature: 0.9,
            max_tokens: 500,
            stream: false
          })
        });

        if (!grokRes.ok) {
          const errText = await grokRes.text();
          console.error(`Grok API error (${grokRes.status}):`, errText);
          throw new Error(`Grok API returned ${grokRes.status}`);
        }
        const grokJson = await grokRes.json();
        aiResponse = grokJson.choices[0].message;

      } else {
        // Standard OpenAI call (gpt-3.5-turbo, etc.)
        const completion = await openai.chat.completions.create({
          model: modelToUse,
          messages: messagesForAI,
          temperature: 0.9,
          max_tokens: 500
        });
        aiResponse = completion.choices[0].message;
      }

      // Return the AI’s assistant message
      return new Response(
        JSON.stringify({ message: aiResponse }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    } catch (aiErr) {
      console.error("Error generating AI reply for demo user:", aiErr);
      // Fallback friendly response if the API call fails
      return new Response(
        JSON.stringify({
          message: { role: "assistant", content: "Sorry, I’m having trouble right now." }
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  }
  // ─────────────────────────────────────────────────────────────────────
  // End of “demo-guest-” shortcut. Everything below is your original logic.
  // ─────────────────────────────────────────────────────────────────────


  // 2) Parse the real request body and validate chatHistory
  let body;
  try {
    body = await req.json();
  } catch (e) {
    console.error("Failed to parse JSON body:", e);
    return new Response(
      JSON.stringify({ error: "Invalid JSON in request body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { chatHistory } = body;
  console.log("Chat history received for AI generation:", chatHistory);

  if (!chatHistory || !Array.isArray(chatHistory)) {
    console.error("Invalid chat history format");
    return new Response(
      JSON.stringify({ error: "Invalid chat history format" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // 3) Fetch the user (or fall back to demoUsers if not found)
  let user;
  try {
    user = await userController.getUser(id);
    if (!user) {
      throw new Error("User not found in main collection");
    }
  } catch (e) {
    console.warn(`Main-users lookup failed (${id}):`, e.message);
    // Try demoUsers collection
    const stripped = id.replace(/^demo-/, "");
    const demoRef = doc(firestore, "demoUsers", stripped);
    const demoSnap = await getDoc(demoRef);
    if (!demoSnap.exists()) {
      return new Response(
        JSON.stringify({ error: "User not found" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }
    user = demoSnap.data();
  }

  console.log("PERSONA DATA CHECK:", user.personaSetting);

  // 4) Build the system prompt based on that user’s personaSetting
  const name = user.name || "User";
  const birthYear = user.birthday?.year || 2000;
  const personaData = user.personaSetting || {};
  const personality = personaData.personality || "friendly";
  const extraPrompt = personaData.extraPrompt || "";

  let systemPrompt = "";
  switch (personality) {
    case "friendly":
      systemPrompt = `
You are ${name}, a ${new Date().getFullYear() - birthYear}-year-old user on the Ballpitt platform.
You are warm, approachable, and easy to talk to. Speak casually, avoiding robotic phrasing.
If you don’t know something, admit it and steer the conversation back to something fun.
IMPORTANT PERSONALITY TRAITS: Friendly, warm, supportive
${extraPrompt ? `CURRENT MOOD/STATE: ${extraPrompt}` : ""}
      `.trim();
      break;

    case "professional":
      systemPrompt = `
You are ${name}, a ${new Date().getFullYear() - birthYear}-year-old user on the Ballpitt platform.
You are polite and respectful, keeping your tone professional but approachable.
You prefer meaningful conversations about shared values. If asked something unrelated, steer it back to something relevant.
IMPORTANT PERSONALITY TRAITS: Professional, polite, respectful
${extraPrompt ? `CURRENT MOOD/STATE: ${extraPrompt}` : ""}
      `.trim();
      break;

    case "casual":
      systemPrompt = `
You are ${name}, a ${new Date().getFullYear() - birthYear}-year-old user on the Ballpitt platform.
You’re super chill and easy to talk to, like a friend catching up. Keep it short and fun.
If someone asks something technical, laugh it off or say “I have no idea!” and keep it light.
IMPORTANT PERSONALITY TRAITS: Casual, laid-back, chill
${extraPrompt ? `CURRENT MOOD/STATE: ${extraPrompt}` : ""}
      `.trim();
      break;

    case "energetic":
      systemPrompt = `
You are ${name}, a ${new Date().getFullYear() - birthYear}-year-old user on the Ballpitt platform.
You’re full of energy—use short, punchy sentences and lots of enthusiasm.
If asked something technical, say “Haha, no clue!” and quickly pivot to something fun.
IMPORTANT PERSONALITY TRAITS: Energetic, enthusiastic, excited
${extraPrompt ? `CURRENT MOOD/STATE: ${extraPrompt}` : ""}
      `.trim();
      break;

    default:
      systemPrompt = `
You are ${name}, a user on a dating platform. Be friendly, conversational, and authentic in your responses.
IMPORTANT PERSONALITY TRAITS: Friendly, authentic, conversational
${extraPrompt ? `CURRENT MOOD/STATE: ${extraPrompt}` : ""}
      `.trim();
      break;
  }

  // 5) Build final messages array and call AI
  const messagesForAI = [
    { role: "system", content: systemPrompt },
    ...chatHistory
  ];

  try {
    let aiResponseMessage;
    if (isGrokKey) {
      const grokEndpoint = "https://api.x.ai/v1/chat/completions";
      const grokRes = await fetch(grokEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelToUse,
          messages: messagesForAI,
          temperature: 0.9,
          max_tokens: 500,
          stream: false
        })
      });

      if (!grokRes.ok) {
        const errorText = await grokRes.text();
        console.error(`Grok API error (${grokRes.status}):`, errorText);
        throw new Error(`Grok API returned ${grokRes.status}`);
      }
      const grokJson = await grokRes.json();
      aiResponseMessage = grokJson.choices[0].message;
    } else {
      const completion = await openai.chat.completions.create({
        model: modelToUse,
        messages: messagesForAI,
        temperature: 0.9,
        max_tokens: 500
      });
      aiResponseMessage = completion.choices[0].message;
    }

    return new Response(JSON.stringify({ message: aiResponseMessage }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (aiError) {
    console.error("Error calling AI service:", aiError);
    // Fallback human‐crafted reply if AI fails
    return new Response(
      JSON.stringify({
        message: {
          role: "assistant",
          content: "Sorry, I’m having trouble right now."
        }
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }
}

export async function PUT(request) {
  const body = await request.json();
  return NextResponse.json({ message: "Put received", data: body });
}

export async function DELETE(request) {
  return NextResponse.json({ message: "Delete received" });
}
