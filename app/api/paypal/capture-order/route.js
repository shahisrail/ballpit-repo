import { NextResponse } from 'next/server';
import transactionController from '../../../controllers/transactionController';

export async function POST(req) {
  try {
    const { orderID } = await req.json();
    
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


const responseText = await tokenResponse.text(); // Log response

console.log("Response Status:", tokenResponse.status);
console.log("Response Body:", responseText);
    
    // Capture the order
    const captureResponse = await fetch(`https://api-m.paypal.com/v2/checkout/orders/${orderID}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${access_token}`
      }
    });
    
    if (!captureResponse.ok) throw new Error('Failed to capture PayPal order');
    
    const captureData = await captureResponse.json();
    
    // Save the transaction in your database
    const transactionData = {
      userId: req.user?.id, // You'll need to implement authentication to get the user ID
      orderId: orderID,
      paymentMethod: 'paypal',
      amount: parseFloat(captureData.purchase_units[0].payments.captures[0].amount.value),
      coins: parseInt(captureData.purchase_units[0].description.replace('Purchase of ', '').replace(' coins', '')),
      status: captureData.status,
      paymentDetails: JSON.stringify(captureData)
    };
    
    // Save transaction to database
    try {
      await transactionController.createTransaction(transactionData);
    } catch (dbError) {
      console.error('Error saving transaction:', dbError);
      // Continue even if DB save fails, as payment was successful
    }
    
    return NextResponse.json(captureData);
  } catch (error) {
    console.error('Error capturing PayPal order:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 