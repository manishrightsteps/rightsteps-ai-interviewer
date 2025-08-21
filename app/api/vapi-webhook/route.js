import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { type, call } = body;

    console.log('Vapi webhook received:', { type, callId: call?.id });

    switch (type) {
      case 'call-start':
        console.log('Call started:', call?.id);
        // Handle call start logic
        break;
      
      case 'call-end':
        console.log('Call ended:', call?.id, 'Duration:', call?.duration);
        // Handle call end logic, save data, etc.
        break;
      
      case 'transcript':
        console.log('Transcript received:', body.transcript);
        // Handle transcript processing
        break;
      
      case 'function-call':
        console.log('Function call received:', body.functionCall);
        // Handle custom function calls
        break;
      
      default:
        console.log('Unknown webhook type:', type);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}