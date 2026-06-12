import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Video, Eye, Award, CheckCircle, AlertOctagon, HelpCircle } from 'lucide-react';

const mockQuestions = [
  { text: "What element does 'O' represent on the periodic table?", options: ["Osmium", "Oxygen", "Gold", "Helium"], correct: 1 },
  { text: "How long does it take for light from the Sun to reach Earth?", options: ["8 seconds", "8 minutes", "8 hours", "Instantly"], correct: 1 },
  { text: "Which component of blood is responsible for carrying oxygen?", options: ["White blood cells", "Platelets", "Red blood cells", "Plasma"], correct: 2 },
  { text: "What is the primary gas found in Earth's atmosphere?", options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"], correct: 2 },
  { text: "What type of energy does a battery store?", options: ["Kinetic", "Thermal", "Chemical", "Nuclear"], correct: 2 }
];

const ExamProctoring = () => {
  const [examStarted, setExamStarted] = useState(false);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examTerminated, setExamTerminated] = useState(false);
  
  // Proctoring States
  const [warnings, setWarnings] = useState(0);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);

  // Focus and Tab Switch Detection
  useEffect(() => {
    if (!examStarted || examSubmitted || examTerminated) return;

    const handleViolation = () => {
      setWarnings(prev => {
        const nextWarnings = prev + 1;
        if (nextWarnings >= 3) {
          terminateExam();
          return 3;
        } else {
          setShowWarningModal(true);
          return nextWarnings;
        }
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleViolation();
      }
    };

    const handleWindowBlur = () => {
      handleViolation();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [examStarted, examSubmitted, examTerminated]);

  // Camera stream activation
  useEffect(() => {
    if (examStarted && !examSubmitted && !examTerminated) {
      navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
        .then(stream => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.warn("Camera stream denied/unsupported:", err);
        });
    }

    return () => {
      stopCamera();
    };
  }, [examStarted, examSubmitted, examTerminated]);

  // Exam timer countdown
  useEffect(() => {
    if (examStarted && !examSubmitted && !examTerminated) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev > 1) {
            return prev - 1;
          } else {
            submitExam(true);
            return 0;
          }
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [examStarted, examSubmitted, examTerminated]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const startExam = () => {
    setExamStarted(true);
    setExamSubmitted(false);
    setExamTerminated(false);
    setWarnings(0);
    setAnswers({});
    setTimeLeft(120);
  };

  const selectAnswer = (qIdx, ansIdx) => {
    setAnswers({ ...answers, [qIdx]: ansIdx });
  };

  const submitExam = (auto = false) => {
    stopCamera();
    if (timerRef.current) clearInterval(timerRef.current);
    setExamSubmitted(true);
    if (auto) alert("Exam time limit exceeded! Your paper has been auto-submitted.");
  };

  const terminateExam = () => {
    stopCamera();
    if (timerRef.current) clearInterval(timerRef.current);
    setExamTerminated(true);
    setShowWarningModal(false);
  };

  const calculateScore = () => {
    let score = 0;
    mockQuestions.forEach((q, idx) => {
      if (answers[idx] === q.correct) score++;
    });
    return score;
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  return (
    <div>
      <div className="page-header">
        <h1>AI-Proctored Exam Room</h1>
        <p>Online examinations monitored in real-time by AI behavior analysis</p>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        
        {/* PRE-EXAM: Instructions Screen */}
        {!examStarted && !examSubmitted && !examTerminated && (
          <div className="glass-card" style={{ padding: '36px', textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(239,68,68,0.1)', color: 'var(--accent-red)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <ShieldAlert size={32} />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800 }}>Start AI Proctored Mid-term</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '8px auto 24px', maxWidth: '500px', lineHeight: '1.6' }}>
              This exam is secure and monitored. Any attempt to switch browser tabs, exit full screen, or look away from the window will trigger warnings.
            </p>

            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '20px', textAlign: 'left', maxWidth: '560px', margin: '0 auto 28px', fontSize: '12.5px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <strong style={{ color: 'var(--text-primary)' }}>⚠️ Critical Exam Rules:</strong>
              <div>• <strong>No Window Blurring:</strong> Switching browser windows or checking search engines will trigger violation warning.</div>
              <div>• <strong>Lobby Warnings:</strong> If you receive <strong>3 warnings</strong>, the system will instantly revoke and terminate your exam paper.</div>
              <div>• <strong>Camera Access:</strong> Please permit video/camera stream for face grid positioning check.</div>
            </div>

            <button className="btn btn-primary" onClick={startExam} style={{ height: '46px', padding: '0 24px' }}>
              I Understand, Start Exam
            </button>
          </div>
        )}

        {/* ACTIVE EXAM SESSION */}
        {examStarted && !examSubmitted && !examTerminated && (
          <div className="grid-2" style={{ gridTemplateColumns: '1fr 2.5fr', gap: '24px' }}>
            
            {/* LEFT COLUMN: Camera and Warnings Indicator */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* Webcam stream */}
              <div className="glass-card" style={{ padding: '16px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
                <h4 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Video size={14} style={{ color: 'var(--accent-red)' }} /> AI Live Proctor Feed
                </h4>
                
                <div style={{ background: '#090d16', width: '100%', height: '140px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} 
                  />
                  {/* Glowing Wireframe face tracking scanner overlay */}
                  <div 
                    style={{
                      position: 'absolute',
                      inset: 0,
                      border: '2px solid rgba(16, 185, 129, 0.4)',
                      borderRadius: '8px',
                      boxShadow: 'inset 0 0 20px rgba(16, 185, 129, 0.15)',
                      pointerEvents: 'none',
                      animation: 'scanPulse 2s infinite ease-in-out'
                    }}
                  />
                  <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(16, 185, 129, 0.2)', border: '1px solid rgba(16, 185, 129, 0.5)', padding: '2px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 700, color: 'var(--accent-green)' }}>
                    🟢 SCANNING
                  </div>
                </div>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '8px', display: 'block' }}>
                  Gaze calibration: Centered
                </span>
              </div>

              {/* Warnings card */}
              <div className="glass-card" style={{ 
                border: warnings > 0 ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(255,255,255,0.08)',
                background: warnings > 0 ? 'rgba(239, 68, 68, 0.02)' : 'rgba(255,255,255,0.02)'
              }}>
                <h4 style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '14px' }}>
                  Security Monitor
                </h4>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span>Tab switch warnings:</span>
                    <strong style={{ color: warnings > 0 ? 'var(--accent-red)' : 'var(--text-primary)' }}>{warnings} / 3</strong>
                  </div>
                  
                  {/* Warnings Indicators blocks */}
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    {[1, 2, 3].map(w => (
                      <div 
                        key={w} 
                        style={{
                          flex: 1,
                          height: '8px',
                          borderRadius: '4px',
                          background: w <= warnings ? 'var(--accent-red)' : 'rgba(255,255,255,0.08)',
                          boxShadow: w <= warnings ? '0 0 10px rgba(239, 68, 68, 0.4)' : 'none',
                          transition: 'all 0.3s'
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Time Remaining */}
              <div className="glass-card" style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Time Remaining</span>
                <h2 style={{ fontSize: '32px', fontWeight: 900, marginTop: '4px', fontFamily: 'monospace', color: timeLeft <= 30 ? 'var(--accent-red)' : 'var(--text-primary)' }}>
                  {formatTime(timeLeft)}
                </h2>
              </div>

            </div>

            {/* RIGHT COLUMN: MCQ Questions List */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 800 }}>General Science midterm</h3>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Progress: {Object.keys(answers).length} of {mockQuestions.length}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', flex: 1 }}>
                {mockQuestions.map((q, qIdx) => (
                  <div key={qIdx} style={{ display: 'flex', gap: '14px', borderBottom: qIdx !== mockQuestions.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none', paddingBottom: qIdx !== mockQuestions.length - 1 ? '20px' : '0px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 700 }}>
                      {qIdx + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px', lineHeight: '1.4' }}>{q.text}</h4>
                      
                      {/* MCQ Options Choices */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        {q.options.map((opt, ansIdx) => {
                          const isSelected = answers[qIdx] === ansIdx;
                          return (
                            <button
                              key={ansIdx}
                              onClick={() => selectAnswer(qIdx, ansIdx)}
                              style={{
                                padding: '10px 14px',
                                borderRadius: '8px',
                                background: isSelected ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.01)',
                                border: isSelected ? '1px solid var(--accent-blue)' : '1px solid rgba(255,255,255,0.05)',
                                color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                                fontSize: '12px',
                                fontWeight: 500,
                                textAlign: 'left',
                                cursor: 'pointer',
                                transition: 'all 0.15s'
                              }}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '18px', textAlign: 'right' }}>
                <button 
                  className="btn btn-primary" 
                  onClick={() => submitExam(false)}
                  disabled={Object.keys(answers).length < mockQuestions.length}
                >
                  Submit Examination
                </button>
              </div>

            </div>

          </div>
        )}

        {/* POST-EXAM: Verification Submitted Screen */}
        {examSubmitted && (
          <div className="glass-card" style={{ padding: '36px', textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16,185,129,0.1)', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', marginBottom: '20px' }}>
              <CheckCircle size={32} />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800 }}>Exam Paper Submitted</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '8px auto 24px', maxWidth: '400px' }}>
              Your examination paper has been evaluated and logged in the academic records database.
            </p>

            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', borderRadius: '12px', maxWidth: '300px', margin: '0 auto 28px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Your Grade Score</span>
              <strong style={{ fontSize: '32px', color: 'var(--accent-green)' }}>
                {calculateScore()} / {mockQuestions.length}
              </strong>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                Security Infraction count: {warnings}
              </span>
            </div>

            <button className="btn btn-secondary" onClick={startExam}>
              Retake Mock Exam
            </button>
          </div>
        )}

        {/* POST-EXAM: Terminated/Revoked Screen */}
        {examTerminated && (
          <div className="glass-card" style={{ padding: '40px', border: '1px solid rgba(239, 68, 68, 0.3)', background: 'rgba(239, 68, 68, 0.02)', textAlign: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(239,68,68,0.15)', color: 'var(--accent-red)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', marginBottom: '24px' }}>
              <AlertOctagon size={32} className="animate-bounce" />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 900, color: 'var(--accent-red)' }}>EXAM REVOKED & LOCKED</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '10px auto 28px', maxWidth: '450px', lineHeight: '1.6' }}>
              This exam has been <strong>auto-revoked</strong> due to exceeding the tab-switch security threshold (3 violations). The incident has been reported to the Principal and saved in your student profile.
            </p>

            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', padding: '16px', borderRadius: '8px', display: 'inline-block', marginBottom: '32px', fontSize: '11px', color: 'var(--accent-red)', fontFamily: 'monospace' }}>
              SYSTEM_MONITOR_CODE: PROCTOR_SECURE_BYPASS_VIOLATION
            </div>

            <div>
              <button className="btn btn-primary" onClick={startExam} style={{ height: '40px' }}>
                Restart Proctoring Session
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Warning Overlay Modal for Tab switches */}
      {showWarningModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' }}>
          <div className="glass-card" style={{ maxWidth: '420px', width: '100%', padding: '32px', textAlign: 'center', border: '1px solid rgba(239,68,68,0.4)', boxShadow: '0 0 30px rgba(239,68,68,0.2)' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(239,68,68,0.15)', color: 'var(--accent-red)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <ShieldAlert size={26} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)' }}>Proctoring Alert!</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: '8px 0 20px', lineHeight: '1.5' }}>
              You left the exam window or switched tabs. This activity has been recorded as a violation.
            </p>
            
            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', marginBottom: '24px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Violation warnings: </span>
              <strong style={{ fontSize: '14px', color: 'var(--accent-red)' }}>{warnings} of 3</strong>
            </div>

            <button 
              className="btn btn-primary" 
              onClick={() => setShowWarningModal(false)}
              style={{ width: '100%', height: '42px', justifyContent: 'center' }}
            >
              Resume Examination
            </button>
          </div>
        </div>
      )}

      {/* Injecting CSS Keyframes dynamically for scanPulse scanner animation */}
      <style>{`
        @keyframes scanPulse {
          0%, 100% { opacity: 0.3; transform: scale(1.0); }
          50% { opacity: 0.8; transform: scale(1.02); }
        }
      `}</style>
    </div>
  );
};

export default ExamProctoring;
