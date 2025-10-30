// pages/api/demo/chat.js

import demoChatController from "../../controllers/demoChatController";

export const GET = async (req) => {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    console.log(`GET /api/demo/chat: Fetching DEMO chat with ID: ${id}`);
    const chat = await demoChatController.getChat(id);
    console.log(`Demo chat data retrieved:`, chat);
    return new Response(JSON.stringify(chat));
  } catch (e) {
    console.error(`Error in GET /api/demo/chat:`, e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 400,
    });
  }
};

export const POST = async (req) => {
  try {
    const chatData = await req.json();
    console.log(`POST /api/demo/chat: Creating DEMO chat with data:`, chatData);
    const chatId = await demoChatController.createChat(chatData);
    console.log(`Demo chat created with ID: ${chatId}`);
    return new Response(JSON.stringify({ id: chatId }), { status: 201 });
  } catch (error) {
    console.error(`Error in POST /api/demo/chat:`, error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
    });
  }
};
