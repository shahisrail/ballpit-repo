import chatController from "@/app/controllers/chatController";

export const GET = async (req) => {
  // Get the user ID from the query parameters
};

export const POST = async (req) => {
  try {
    const storyData = await req.json(); // Parse the JSON body for chat data
    const storyId = await chatController.createStory(storyData); // Create a new chat
    return new Response(JSON.stringify({ ok: true, id: storyId }));
  } catch (error) {
    console.log(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
    });
  }
};
