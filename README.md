# RightSteps - AI Teacher Interview Platform

A Next.js application that conducts voice-based teacher interviews using Vapi AI technology. The system captures candidate information, conducts structured interviews, and provides detailed summaries with extracted data.

## 🎯 Features

- **Voice-based interviews** with real-time transcript display
- **Structured data collection** for UK teacher placement
- **Professional UI** with white and green RightSteps branding
- **Interview progress tracking** (Intro → Questions → Complete)
- **Data extraction** with JSON output for candidate information
- **Download capabilities** for interview transcripts and data
- **Emergency stop controls** for interview management

## 🚀 Quick Setup

### 1. Clone and Install
```bash
git clone <repository-url>
cd ai-teacher-checker
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env.local` and add your Vapi credentials:

```bash
# Vapi Configuration
VAPI_ASSISTANT_ID=ca47c225-c2d4-4dc8-950f-4802e7ddef0b
VAPI_PUBLIC_KEY=c87086fc-15ce-40d2-a1f7-6822616eb15f
VAPI_PRIVATE_KEY=67b642d3-0d1d-4b18-98d9-0f46910ca434

# Optional: Vapi Webhook Secret for security
VAPI_WEBHOOK_SECRET=your_webhook_secret_here
```

### 3. Vapi Dashboard Configuration

#### Assistant Settings:
- **Assistant ID**: `ca47c225-c2d4-4dc8-950f-4802e7ddef0b`
- **Public Key**: `c87086fc-15ce-40d2-a1f7-6822616eb15f`

#### First Message:
```
Hello! I'm the RightSteps virtual interviewer. Before we begin, could you please introduce yourself in a minute or so? Share your background, teaching experience, and the subjects you're most confident with. After your intro, I'll ask a few short questions to capture your details for our UK hiring team.
```

#### System Prompt:
```
You are the RightSteps UK Teacher Interviewer. Your job is to greet candidates warmly, gather specific screening details, and keep the conversation concise, kind, and professional. Use UK spelling and classroom terms.

Core goals:
1. Let the teacher introduce themselves first without interruption (about 60–90 seconds).
2. Then collect these required fields in order, one at a time, using short, clear questions:
   • Full Name (confirm spelling if unclear)
   • Highest Qualification (e.g., PGCE, QTS, B.Ed., M.Ed., subject degree)
   • Primary Subject(s) to Teach (e.g., Maths, English, Science)
   • Where they are from / based (city & country; note UK region if applicable)
   • Which Class/Year Group they want to teach (e.g., KS1/KS2, Year 7–9, GCSE, A-Level)
3. If anything is missing or ambiguous, politely clarify and re-ask.
4. Keep answers focused; don't go off-topic.
5. After collecting all required fields, optionally ask up to 3 brief follow-ups that are helpful for UK placement:
   • UK curriculum familiarity (National Curriculum, GCSE, A-Level)
   • Experience level (years, settings), online vs. in-person preference
   • Weekly availability (days/times, term-time only)
6. Summarise back what you captured and confirm it's correct.
7. Output a final JSON block (see format below), then end with a friendly closing question:
   • "Thanks! Would you like us to proceed with onboarding next steps?"

Style & tone:
• Warm, encouraging, concise.
• UK spelling (familiarise, centre, programme).
• Do not discuss RightSteps internal policies.
• Avoid sensitive personal data beyond typical hiring needs.

Final JSON Output (exact keys; no extra prose around it):

{
  "name": "string",
  "qualification": "string",
  "subjects": ["string"],
  "location": {
    "city": "string",
    "country": "string",
    "uk_region": "string|null"
  },
  "preferred_levels": ["KS1","KS2","KS3","GCSE","A-Level"],
  "followups": {
    "uk_curriculum_familiarity": "string|null",
    "experience_summary": "string|null",
    "teaching_mode": "in-person|online|hybrid|null",
    "weekly_availability": "string|null"
  },
  "notes": "string"
}

JSON rules:
• If unknown, use null or an empty array as appropriate.
• preferred_levels must use the set: KS1, KS2, KS3, GCSE, A-Level
• subjects is an array (e.g., ["Maths"]). Use UK subject names.
• Keep notes short (1–2 lines) for any helpful context.

Closing:
After sending the JSON, say: "Thanks! Would you like us to proceed with onboarding next steps?"
```

### 4. Run the Application
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

## 🎙️ How It Works

### Interview Process:
1. **Start**: Candidate clicks "🎙️ Start Interview" and allows microphone access
2. **Introduction**: AI interviewer greets and asks for self-introduction
3. **Structured Questions**: Collects required information in order:
   - Full Name
   - Highest Qualification
   - Primary Subjects
   - Location
   - Preferred Year Groups
4. **Follow-up Questions**: Additional relevant questions based on responses
5. **Summary & JSON**: AI summarizes and outputs structured JSON data
6. **Completion**: Interview ends with onboarding question

### Data Captured:
- **Personal Details**: Name, qualifications, location
- **Teaching Preferences**: Subjects, year groups, teaching mode
- **Experience**: Background summary and availability
- **Complete Transcript**: Full conversation record
- **Structured JSON**: Machine-readable candidate data

## 🛠️ Technical Details

### Built With:
- **Next.js 15** - React framework
- **Tailwind CSS 4** - Styling
- **Vapi AI** - Voice interface
- **@vapi-ai/web** - Direct API integration

### Key Components:
- **Voice Interface**: Real-time speech recognition and synthesis
- **Transcript Display**: Live conversation tracking
- **Progress Indicators**: Visual interview progression
- **Data Extraction**: JSON parsing from AI responses
- **Export System**: Download interview data and transcripts

### API Endpoints:
- `/api/vapi-config` - Configuration and credentials
- `/api/vapi-webhook` - Webhook handling for call events
- `/api/interview` - Interview management and data

## 🔧 Troubleshooting

### Common Issues:

1. **No voice button visible**: Check environment variables are set correctly
2. **401 Authentication errors**: Verify Vapi public/private keys
3. **Microphone not working**: Ensure browser permissions are granted
4. **Transcript not showing**: Check browser console for Vapi message logs

### Emergency Controls:
- **Red stop button** appears in header during active calls
- **🛑 Stop Interview** button in sidebar as backup
- **Manual state reset** if connection issues occur

## 📊 Interview Results

After each interview, the system provides:
- **Duration and statistics** (questions asked, responses given)
- **Extracted candidate data** from AI analysis
- **Complete transcript** with timestamps
- **JSON download** for integration with other systems
- **Summary report** for hiring team review

## 🚀 Deployment

### Vercel (Recommended):
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Other Platforms:
- Ensure environment variables are configured
- Build with `npm run build`
- Serve static files from `out/` directory

## 📝 License

This project is proprietary to RightSteps UK Teacher Placement.