import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const assistantId = process.env.VAPI_ASSISTANT_ID;
    const publicKey = process.env.VAPI_PUBLIC_KEY;
    const privateKey = process.env.VAPI_PRIVATE_KEY;
    
    if (!assistantId) {
      return NextResponse.json(
        { error: 'VAPI_ASSISTANT_ID environment variable is not configured' },
        { status: 500 }
      );
    }

    if (!publicKey) {
      return NextResponse.json(
        { error: 'VAPI_PUBLIC_KEY environment variable is not configured' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      assistantId,
      publicKey,
      privateKey, // Include private key if available
      tags: ['teacher-interview', 'rightsteps'],
      metadata: {
        company: 'RightSteps',
        purpose: 'Teacher Interview Platform'
      }
    });
  } catch (error) {
    console.error('Error fetching Vapi config:', error);
    return NextResponse.json(
      { error: 'Failed to fetch configuration' },
      { status: 500 }
    );
  }
}