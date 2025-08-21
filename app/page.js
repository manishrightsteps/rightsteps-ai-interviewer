'use client';
import { useEffect, useState, useRef } from 'react';
import Vapi from '@vapi-ai/web';

export default function Home() {
  const [isCallActive, setIsCallActive] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [currentStep, setCurrentStep] = useState('waiting'); // waiting, intro, questions, complete
  const [isLoading, setIsLoading] = useState(false);
  const [config, setConfig] = useState(null);
  const [interviewData, setInterviewData] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const vapiRef = useRef(null);
  const transcriptRef = useRef(null);

  useEffect(() => {
    // Initialize Vapi client - following your friend's pattern
    const initVapi = async () => {
      try {
        console.log('Initializing Vapi client...');
        
        // Fetch configuration from our API
        const response = await fetch('/api/vapi-config');
        const configData = await response.json();
        
        if (configData.error) {
          console.error('Configuration error:', configData.error);
          return;
        }
        
        console.log('Using config:', {
          publicKey: configData.publicKey ? `${configData.publicKey.substring(0, 10)}...` : 'missing',
          assistantId: configData.assistantId ? 'provided' : 'missing'
        });
        
        setConfig(configData);
        
        // Create Vapi instance with PUBLIC key (not private key for client-side)
        const vapi = new Vapi(configData.publicKey);
        vapiRef.current = vapi;

        // Set up event listeners - following your friend's pattern
        vapi.on('call-start', () => {
          console.log('Call has started.');
          console.log('Setting isCallActive to true');
          setIsCallActive(true);
          setCurrentStep('intro');
          setIsLoading(false);
          addToTranscript('system', 'Interview started. Please introduce yourself when ready.');
        });

        vapi.on('call-end', () => {
          console.log('Call has ended.');
          setIsCallActive(false);
          setCurrentStep('complete');
          setIsLoading(false);
          setShowResults(true);
          addToTranscript('system', 'Interview completed. Thank you for your time!');
          
          // Extract interview data from transcript for summary - using current transcript
          setTimeout(() => {
            const currentTranscript = transcript;
            const candidateMessages = currentTranscript.filter(t => t.speaker === 'candidate');
            const interviewerMessages = currentTranscript.filter(t => t.speaker === 'interviewer');
            
            setInterviewData({
              duration: currentTranscript.length >= 2 ? 
                Math.round((new Date(currentTranscript[currentTranscript.length - 1].timestamp || Date.now()) - 
                           new Date(currentTranscript[0].timestamp || Date.now())) / 1000 / 60) + ' minutes' : 
                'Less than 1 minute',
              candidateResponses: candidateMessages.length,
              questionsAsked: interviewerMessages.filter(msg => msg.text.includes('?')).length,
              totalMessages: currentTranscript.length,
              lastJsonResponse: extractLastJsonFromTranscript()
            });
          }, 100);
        });

        vapi.on('speech-start', () => {
          console.log('User started speaking.');
          // User speech indicator
        });

        vapi.on('speech-end', () => {
          console.log('User finished speaking.');
          // Remove user speech indicator
        });

        vapi.on('message', (message) => {
          console.log('Vapi message:', message);
          
          if (message.type === 'transcript') {
            const transcriptMessage = message.transcript;
            console.log('Transcript message:', transcriptMessage);
            
            // Show both partial and final transcripts for better UX
            if (transcriptMessage.type === 'final') {
              const speaker = transcriptMessage.role === 'assistant' ? 'interviewer' : 'candidate';
              addToTranscript(speaker, transcriptMessage.text);
              updateInterviewProgress(transcriptMessage.text, speaker);
            }
          }
          
          // Handle function call results (for interview data extraction)
          if (message.type === 'function-call') {
            console.log('Function call:', message.functionCall);
          }
          
          // Handle any other message types
          if (message.type === 'conversation-update') {
            console.log('Conversation update:', message);
          }
        });

        vapi.on('error', (error) => {
          console.error('Vapi error:', error);
          setIsCallActive(false);
          setIsLoading(false);
          alert('Voice system error. Please try again.');
        });

        console.log('Vapi client initialized successfully');
      } catch (error) {
        console.error('Failed to initialize Vapi:', error);
      }
    };

    initVapi();

    // Cleanup function - following your friend's pattern
    return () => {
      if (vapiRef.current) {
        vapiRef.current.stop();
        vapiRef.current = null;
      }
      setIsCallActive(false);
      setCurrentStep('waiting');
    };
  }, []);

  const addToTranscript = (speaker, text) => {
    const newEntry = {
      id: Date.now(),
      speaker,
      text,
      timestamp: new Date().toLocaleTimeString()
    };
    setTranscript(prev => [...prev, newEntry]);
  };

  const updateInterviewProgress = (text, speaker) => {
    if (speaker === 'interviewer') {
      if (text.includes('introduce yourself') || text.includes('tell me about yourself')) {
        setCurrentStep('intro');
      } else if (text.includes('Full Name') || text.includes('qualification') || text.includes('subject')) {
        setCurrentStep('questions');
      } else if (text.includes('JSON') || text.includes('onboarding')) {
        setCurrentStep('complete');
      }
    }
  };


  useEffect(() => {
    // Auto-scroll to bottom of transcript
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript]);

  const extractLastJsonFromTranscript = () => {
    // Look for JSON in the last few interviewer messages
    const recentInterviewerMessages = transcript
      .filter(t => t.speaker === 'interviewer')
      .slice(-3)
      .reverse();
    
    for (const message of recentInterviewerMessages) {
      try {
        const jsonMatch = message.text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
      } catch (e) {
        // Continue searching
      }
    }
    return null;
  };

  const getStepStatus = (step) => {
    const steps = ['waiting', 'intro', 'questions', 'complete'];
    const currentIndex = steps.indexOf(currentStep);
    const stepIndex = steps.indexOf(step);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">RS</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">RightSteps</h1>
                <p className="text-sm text-gray-600">Teacher Interview Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${isCallActive ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span className="text-sm font-medium">
                {isCallActive ? 'Interview Active' : 'Ready to Start'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Interview Area */}
          <div className="lg:col-span-2">
            <div className="card p-6 h-[600px] flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Live Interview</h2>
                <div className="flex items-center gap-4">
                  {isCallActive && (
                    <button 
                      onClick={() => {
                        console.log('Ending call from header...');
                        if (vapiRef.current) {
                          vapiRef.current.stop();
                        }
                      }}
                      className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg inline-flex items-center gap-2 text-sm"
                    >
                      📞 End Interview
                    </button>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <div className={`w-2 h-2 rounded-full animate-pulse ${isCallActive ? 'bg-red-500' : 'bg-gray-300'}`}></div>
                    {isCallActive ? 'Recording' : 'Ready'}
                  </div>
                </div>
              </div>

              {/* Interview Progress */}
              <div className="mb-6">
                <div className="flex items-center gap-4">
                  {[
                    { key: 'waiting', label: 'Start', icon: '🎯' },
                    { key: 'intro', label: 'Introduction', icon: '👋' },
                    { key: 'questions', label: 'Questions', icon: '❓' },
                    { key: 'complete', label: 'Complete', icon: '✅' }
                  ].map((step) => (
                    <div key={step.key} className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all
                        ${getStepStatus(step.key) === 'completed' ? 'bg-emerald-500 text-white' : 
                          getStepStatus(step.key) === 'active' ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-500' : 
                          'bg-gray-100 text-gray-500'}`}>
                        {step.icon}
                      </div>
                      <span className={`text-sm font-medium ${getStepStatus(step.key) === 'active' ? 'text-emerald-700' : 'text-gray-500'}`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Transcript Area */}
              <div className="flex-1 border rounded-lg bg-gray-50 p-4 overflow-hidden">
                <div ref={transcriptRef} className="h-full overflow-y-auto space-y-4">
                  {!isCallActive ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 floating-element">
                        <span className="text-2xl">🎙️</span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Start Your Interview</h3>
                      <p className="text-gray-600 mb-6">Click the voice button to begin your teacher interview with RightSteps AI interviewer.</p>
                      
                      {!config ? (
                        <button 
                          disabled
                          className="bg-gray-300 text-gray-500 font-semibold py-3 px-6 rounded-lg mb-6 inline-flex items-center gap-2 cursor-not-allowed"
                        >
                          <div className="animate-spin w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full"></div>
                          Initializing Voice System...
                        </button>
                      ) : isLoading ? (
                        <button 
                          disabled
                          className="bg-blue-300 text-blue-600 font-semibold py-3 px-6 rounded-lg mb-6 inline-flex items-center gap-2 cursor-not-allowed"
                        >
                          <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                          Starting Interview...
                        </button>
                      ) : isCallActive ? (
                        <button 
                          onClick={() => {
                            console.log('Ending call...');
                            if (vapiRef.current) {
                              vapiRef.current.stop();
                            }
                          }}
                          className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg mb-6 inline-flex items-center gap-2"
                        >
                          📞 End Interview
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            console.log('Start Interview button clicked');
                            
                            if (!vapiRef.current || !config) {
                              alert('Voice system not ready. Please refresh the page.');
                              return;
                            }
                            
                            setIsLoading(true);
                            
                            try {
                              console.log('Starting Vapi call...');
                              console.log('Using assistant ID:', config.assistantId);
                              
                              vapiRef.current.start(config.assistantId);
                            } catch (error) {
                              console.error('Error starting call:', error);
                              setIsLoading(false);
                              alert('Failed to start interview: ' + error.message + '\n\nPlease ensure you have granted microphone permission and try again.');
                            }
                          }}
                          className="btn-primary mb-6 inline-flex items-center gap-2 hover:scale-105 transform transition-all"
                        >
                          🎙️ Start Interview
                        </button>
                      )}
                      
                      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 text-left max-w-md mx-auto">
                        <h4 className="font-semibold text-emerald-800 mb-2">What to expect:</h4>
                        <ul className="text-sm text-emerald-700 space-y-1">
                          <li>• Introduction (1-2 minutes)</li>
                          <li>• Basic qualification questions</li>
                          <li>• Subject and experience details</li>
                          <li>• UK teaching preferences</li>
                        </ul>
                      </div>
                    </div>
                  ) : transcript.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="animate-pulse">
                        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <span className="text-xl">👂</span>
                        </div>
                        <p className="text-gray-600">Listening...</p>
                      </div>
                    </div>
                  ) : (
                    transcript.map((entry) => (
                      <div key={entry.id} className={`flex gap-3 ${entry.speaker === 'candidate' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0
                          ${entry.speaker === 'interviewer' ? 'bg-emerald-500 text-white' : 
                            entry.speaker === 'candidate' ? 'bg-blue-500 text-white' : 
                            'bg-gray-500 text-white'}`}>
                          {entry.speaker === 'interviewer' ? 'AI' : entry.speaker === 'candidate' ? 'You' : 'SYS'}
                        </div>
                        <div className={`flex-1 ${entry.speaker === 'candidate' ? 'text-right' : ''}`}>
                          <div className={`inline-block max-w-[80%] p-3 rounded-lg text-sm
                            ${entry.speaker === 'interviewer' ? 'bg-white border border-emerald-200' : 
                              entry.speaker === 'candidate' ? 'bg-blue-50 border border-blue-200' : 
                              'bg-gray-100 border border-gray-200'}`}>
                            <p className="text-gray-900">{entry.text}</p>
                            <p className="text-xs text-gray-500 mt-1">{entry.timestamp}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              
              {/* Interview Results Section */}
              {showResults && interviewData && (
                <div className="mt-6 card p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">📋 Interview Summary</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Interview Stats */}
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-3">Interview Statistics</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Duration:</span>
                          <span className="font-medium">{interviewData.duration}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Questions Asked:</span>
                          <span className="font-medium">{interviewData.questionsAsked}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Candidate Responses:</span>
                          <span className="font-medium">{interviewData.candidateResponses}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Messages:</span>
                          <span className="font-medium">{interviewData.totalMessages}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Extracted Data */}
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-3">Captured Information</h4>
                      {interviewData.lastJsonResponse ? (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm">
                          <div className="space-y-1">
                            {interviewData.lastJsonResponse.name && (
                              <div><span className="font-medium">Name:</span> {interviewData.lastJsonResponse.name}</div>
                            )}
                            {interviewData.lastJsonResponse.qualification && (
                              <div><span className="font-medium">Qualification:</span> {interviewData.lastJsonResponse.qualification}</div>
                            )}
                            {interviewData.lastJsonResponse.subjects && (
                              <div><span className="font-medium">Subjects:</span> {interviewData.lastJsonResponse.subjects.join(', ')}</div>
                            )}
                            {interviewData.lastJsonResponse.location && (
                              <div><span className="font-medium">Location:</span> {interviewData.lastJsonResponse.location.city}, {interviewData.lastJsonResponse.location.country}</div>
                            )}
                            {interviewData.lastJsonResponse.preferred_levels && (
                              <div><span className="font-medium">Levels:</span> {interviewData.lastJsonResponse.preferred_levels.join(', ')}</div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm text-gray-600">
                          No structured data captured. The interview may have ended early.
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-3">
                    <button 
                      onClick={() => {
                        const dataStr = JSON.stringify({
                          transcript: transcript,
                          interviewData: interviewData
                        }, null, 2);
                        const dataBlob = new Blob([dataStr], {type: 'application/json'});
                        const url = URL.createObjectURL(dataBlob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = `interview-${new Date().toISOString().split('T')[0]}.json`;
                        link.click();
                      }}
                      className="btn-primary"
                    >
                      📥 Download Data
                    </button>
                    <button 
                      onClick={() => {
                        setShowResults(false);
                        setInterviewData(null);
                        setTranscript([]);
                        setCurrentStep('waiting');
                      }}
                      className="btn-secondary"
                    >
                      🔄 Start New Interview
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Interview Status */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Interview Status</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium">{isCallActive ? '🕒 Active' : '⏸️ Not Started'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Current Phase</span>
                  <span className="font-medium capitalize text-emerald-600">
                    {currentStep.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Call Active</span>
                  <span className="font-medium">
                    {isCallActive ? '✅ Yes' : '❌ No'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Questions Asked</span>
                  <span className="font-medium">{transcript.filter(t => t.speaker === 'interviewer' && t.text.includes('?')).length}</span>
                </div>
              </div>
            </div>

            {/* Emergency Controls */}
            {(currentStep === 'intro' || currentStep === 'questions') && (
              <div className="card p-6 bg-red-50 border-red-200">
                <h3 className="text-lg font-semibold mb-4 text-red-800">Interview Controls</h3>
                <button 
                  onClick={() => {
                    console.log('Emergency stop clicked');
                    console.log('Current vapiRef:', vapiRef.current);
                    console.log('Current isCallActive:', isCallActive);
                    if (vapiRef.current) {
                      vapiRef.current.stop();
                    } else {
                      // Force end the interview if vapi ref is lost
                      setIsCallActive(false);
                      setCurrentStep('complete');
                      setIsLoading(false);
                      addToTranscript('system', 'Interview ended manually.');
                    }
                  }}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-4 rounded-lg"
                >
                  🛑 Stop Interview
                </button>
                <p className="text-xs text-red-600 mt-2">Click this if the main stop button is not visible</p>
              </div>
            )}

            {/* Instructions */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Instructions</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-emerald-600 text-xs">1</span>
                  </div>
                  <p className="text-gray-700">Click &quot;Start Interview&quot; button and allow microphone access</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-emerald-600 text-xs">2</span>
                  </div>
                  <p className="text-gray-700">Introduce yourself for 1-2 minutes</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-emerald-600 text-xs">3</span>
                  </div>
                  <p className="text-gray-700">Answer questions clearly and concisely</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-emerald-600 text-xs">4</span>
                  </div>
                  <p className="text-gray-700">Wait for confirmation before ending</p>
                </div>
              </div>
            </div>

            {/* Technical Info */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Technical Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform</span>
                  <span className="font-medium">Vapi AI</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">API Status</span>
                  <span className={`font-medium ${config ? 'text-green-600' : 'text-red-600'}`}>
                    {config ? '✅ Ready' : '❌ Loading'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Assistant ID</span>
                  <span className="font-medium text-xs">
                    ✅ Set
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Transcript</span>
                  <span className="font-medium text-green-600">Live</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}