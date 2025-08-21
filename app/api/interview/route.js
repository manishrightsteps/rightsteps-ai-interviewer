import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { candidateName, candidateEmail, interviewType } = body;

    // Validate required fields
    if (!candidateName || !candidateEmail) {
      return NextResponse.json(
        { error: 'Candidate name and email are required' },
        { status: 400 }
      );
    }

    // Here you would typically save interview data to a database
    const interviewData = {
      id: generateInterviewId(),
      candidateName,
      candidateEmail,
      interviewType: interviewType || 'teacher-interview',
      status: 'scheduled',
      createdAt: new Date().toISOString(),
      company: 'RightSteps'
    };

    console.log('Interview scheduled:', interviewData);

    return NextResponse.json({
      success: true,
      interview: interviewData,
      message: 'Interview scheduled successfully'
    });
  } catch (error) {
    console.error('Interview scheduling error:', error);
    return NextResponse.json(
      { error: 'Failed to schedule interview' },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return interview types and configuration
  return NextResponse.json({
    interviewTypes: [
      {
        id: 'teacher-interview',
        name: 'Teacher Interview',
        description: 'Comprehensive teacher evaluation interview',
        duration: '30-45 minutes'
      }
    ],
    company: 'RightSteps',
    features: [
      'AI-powered conversation',
      'Real-time transcript',
      'Automated evaluation',
      'Professional assessment'
    ]
  });
}

function generateInterviewId() {
  return 'INT-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}