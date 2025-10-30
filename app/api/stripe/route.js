import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY); // Use your secret key here

const paymentMethods = [
  "card",                 // Credit/debit cards (Visa, Mastercard, Amex, etc.)
  "us_bank_account",      // ACH Direct Debit (US bank accounts)
  'cashapp',
];

export const POST = async (req) => {
  try {
    const body = await req.json(); // Use req.json() to parse the request body
    const { amount, currency, type } = body; // Extract amount and currency from the request body
    const url = new URL(req.url);
    // Create a Stripe Checkout session
    let success, cancel;
    if(type) {
      success = "earnings";
      cancel = "earnings";
    }
    else {
      success = "swipe";
      cancel = "coins";
    }
    const session = await stripe.checkout.sessions.create({
      payment_method_types: paymentMethods,
      line_items: [
        {
          price_data: {
            currency: currency,
            product_data: {
              name: 'Ballpitt Payment',
            },
            unit_amount: amount, // Amount in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${url.origin}/${success}`,
      cancel_url: `${url.origin}/${cancel}`,
    });

    // Respond with the session ID
    return new Response(JSON.stringify({ id: session.id }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error(err);

    // Respond with an error
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};