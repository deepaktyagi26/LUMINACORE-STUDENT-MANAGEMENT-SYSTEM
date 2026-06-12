import React, { useState } from 'react';
import { Megaphone, Volume2, X } from 'lucide-react';

const NoticeTicker = () => {
  const [visible, setVisible] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const noticeText = "ALERT: Mid-term performance report card signatures are now being published on the Blockchain Ledger. Please check your student portal to verify your document hash validity!";

  const handleReadAloud = (e) => {
    e.stopPropagation();
    if (!window.speechSynthesis) {
      alert("Text-to-Speech is not supported in your browser.");
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(noticeText);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (!visible) return null;

  return (
    <div 
      className="notice-ticker-wrapper"
      style={{
        width: '100%',
        background: 'rgba(239, 68, 68, 0.08)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(239, 68, 68, 0.2)',
        padding: '10px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
        zIndex: 999,
        position: 'relative'
      }}
    >
      {/* Mega icon */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-red)' }}>
        <Megaphone size={16} className="animate-pulse" />
        <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notice:</span>
      </div>

      {/* Scrolling Text Window */}
      <div style={{ flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', position: 'relative' }}>
        <div 
          style={{
            display: 'inline-block',
            paddingLeft: '100%',
            animation: 'marquee 25s linear infinite',
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--text-secondary)'
          }}
        >
          {noticeText}
        </div>
      </div>

      {/* TTS and Close Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={handleReadAloud}
          className="btn"
          style={{
            padding: '5px 12px',
            height: '28px',
            fontSize: '11px',
            fontWeight: 600,
            background: isSpeaking ? 'var(--accent-red)' : 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            boxShadow: isSpeaking ? '0 0 10px rgba(239, 68, 68, 0.3)' : 'none'
          }}
        >
          <Volume2 size={12} /> {isSpeaking ? "Mute Announcement" : "Read Aloud"}
        </button>

        <button 
          onClick={() => setVisible(false)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            display: 'inline-flex',
            padding: '4px'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <X size={14} />
        </button>
      </div>

      {/* Injecting CSS Keyframes dynamically for marquee animation */}
      <style>{`
        @keyframes marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-100%, 0, 0); }
        }
      `}</style>
    </div>
  );
};

export default NoticeTicker;
