import giftController from '../../controllers/giftController';

export const GET = async (req) => {
    const url = new URL(req.url); // Create a URL object from the request URL
    const id = url.searchParams.get('id');

    try {
        if (id) {
            // If an ID is provided, get a specific gift
            const gift = await giftController.getGift(id);
            return new Response(JSON.stringify(gift), { status: 200 });
        } else {
            // If no ID is provided, get all gifts
            const gifts = await giftController.getAllGifts();
            return new Response(JSON.stringify(gifts), { status: 200 });
        }
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 404 });
    }
};

export const POST = async (req) => {
    try {
        
        let giftData = await req.json(); 

        const gift = await giftController.createGift(giftData); // Create the gift
        return new Response(JSON.stringify(gift), { status: 201 }); // Return the created gift
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 400 }); // Handle errors
    }
};

export const PUT = async (req) => {
    const url = new URL(req.url); // Create a URL object from the request URL
    const id = url.searchParams.get('id'); // Get the ID from the query parameters

    try {
        let updateData = await req.json();

        if (!id) {
            return new Response(JSON.stringify({ error: 'ID is required' }), { status: 400 }); // Handle missing ID
        }
        const updatedGift = await giftController.updateGift(id, updateData); 
        return new Response(JSON.stringify(updatedGift), { status: 200 }); // Return the updated gift data
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 400 }); // Handle errors
    }
};

export const DELETE = async (req, { params }) => {
    const url = new URL(req.url); // Create a URL object from the request URL
    const id = url.searchParams.get('id');
    try {
        const result = await giftController.deleteGift(id);
        return new Response(JSON.stringify(result), { status: 200 });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 400 });
    }
};