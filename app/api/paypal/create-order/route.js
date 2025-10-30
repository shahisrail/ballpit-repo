import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { coin, price } = await req.json();
    
    // PayPal API credentials
    const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_SECRET_KEY;
    
    // Get an access token
    const tokenResponse = await fetch('https://api-m.paypal.com/v1/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
      },
      body: 'grant_type=client_credentials'
    });
    
    if (!tokenResponse.ok) throw new Error('Failed to get PayPal access token');
    
    const { access_token } = await tokenResponse.json();
    
    // Create an order
    const orderResponse = await fetch('https://api-m.paypal.com/v2/checkout/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${access_token}`
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'USD',
              value: price.toString()
            },
            description: `Purchase of ${coin} coins`
          }
        ]
      })
    });
    
    if (!orderResponse.ok) throw new Error('Failed to create PayPal order');
    
    const orderData = await orderResponse.json();
    
    return NextResponse.json({ id: orderData.id });
  } catch (error) {
    console.error('Error creating PayPal order:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 