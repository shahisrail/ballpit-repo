import interestController from '../../controllers/interestController';

export const GET = async (req) => {
    const url = new URL(req.url); 
    const id = url.searchParams.get('id');
    try {
        if (id) {
            // If an ID is provided, get a specific gift
            const interest = await interestController.getInterests(id);
            return new Response(JSON.stringify(interest), { status: 200 });
        } else {
            // If no ID is provided, get all gifts
            const interests = await interestController.getAllInterests();
            return new Response(JSON.stringify(interests), { status: 200 });
        }
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 404 });
    }
};

export const POST = async (req) => {
    try {
        
        let interestData = await req.json(); 

        const interest = await interestController.createInterest(interestData); // Create the interest
        return new Response(JSON.stringify(interest), { status: 201 }); // Return the created gift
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

        const updatedInterest = await interestController.updateInterest(id, updateData); // Call the controller to update the Interest
        return new Response(JSON.stringify(updatedInterest), { status: 200 }); // Return the updated gift data
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 400 }); // Handle errors
    }
};

export const DELETE = async (req, { params }) => {
    const url = new URL(req.url); // Create a URL object from the request URL
    const id = url.searchParams.get('id');
    try {
        const result = await interestController.deleteGift(id);
        return new Response(JSON.stringify(result), { status: 200 });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 400 });
    }
};