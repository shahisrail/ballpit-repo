import transactionController from '../../controllers/transactionController';

export const GET = async (req) => {
    const url = new URL(req.url);
    const id = url.searchParams.get('id'); // Get the user ID from the query parameters

    try {
        if (id) {
            const transaction = await transactionController.getTransactions(id);
            return new Response(JSON.stringify(transaction), { status: 200 });
        } else {
            const alltransaction = await transactionController.getAllTransactions();
            return new Response(JSON.stringify(alltransaction), { status: 200 });
        }
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 404 });
    }
};

export const POST = async (req) => {
    try {
        const transactionData = await req.json(); // Parse the JSON body for transaction data
        const transactionId = await transactionController.createTransaction(transactionData); // Create a new transaction
        return new Response(JSON.stringify({ id: transactionId }), { status: 201 });
    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 400 });
    }
};