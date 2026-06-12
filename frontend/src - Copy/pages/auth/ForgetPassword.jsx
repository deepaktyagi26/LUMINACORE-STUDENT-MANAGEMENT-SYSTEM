import  { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, GraduationCap, ArrowLeft, CheckCircle } from 'lucide-react';
import { authAPI } from '../../api/api'; // adjust path if needed

const ForgotPassword = () => {
  const [email, setEmail]       = useState('');
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const navigate                = useNavigate();

  const bgImages = [
    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&q=90',
    'https://images.unsplash.com/photo-1562774053-701939374585?w=1600&q=90',
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&q=90',
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=1600&q=90',
  ];
  const [bgIdx, setBgIdx] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setBgIdx(i => (i + 1) % bgImages.length), 6000);
    return () => clearInterval(iv);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await authAPI.forgotPassword(email);
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .fp-root {
          position: fixed; inset: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* BG */
        .fp-bg { position: absolute; inset: 0; z-index: 0; }
        .fp-slide {
          position: absolute; inset: 0;
          background-size: cover;
          background-position: center 30%;
          transition: opacity 2.2s ease-in-out;
        }
        .fp-slide.on  { opacity: 1; }
        .fp-slide.off { opacity: 0; }
        .fp-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(
            110deg,
            rgba(0,0,0,0.52) 0%,
            rgba(0,0,0,0.38) 45%,
            rgba(0,0,0,0.10) 100%
          );
        }

        /* HEADER */
        .fp-header {
          position: absolute; top: 0; left: 0; right: 0;
          z-index: 20;
          padding: 20px 40px;
          display: flex; align-items: center; justify-content: space-between;
          background: rgba(255,255,255,0.55);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.6);
          box-shadow: 0 2px 20px rgba(0,0,0,0.06);
        }
        .fp-brand { display: flex; align-items: center; gap: 11px; }
        .fp-brand-icon {
          width: 40px; height: 40px;
          background: linear-gradient(135deg, #059669, #34d399);
          border-radius: 11px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 14px rgba(16,185,129,0.35);
        }
        .fp-brand-name { font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
        .fp-brand-sub  { font-size: 11px; font-weight: 500; color: #64748b; }
        .fp-header-tag {
          font-size: 12px; font-weight: 600; color: #059669;
          background: rgba(16,185,129,0.1);
          border: 1px solid rgba(16,185,129,0.2);
          padding: 5px 14px; border-radius: 20px;
        }

        /* CARD */
        .fp-card {
          position: relative; z-index: 10;
          width: 440px;
          background: rgba(255,255,255,0.88);
          border: 1px solid rgba(255,255,255,0.95);
          backdrop-filter: blur(32px);
          -webkit-backdrop-filter: blur(32px);
          border-radius: 24px;
          padding: 44px 40px 40px;
          box-shadow: 0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.7) inset;
          opacity: 0;
          animation: fp-up 0.6s ease forwards 0.1s;
        }
        .fp-card::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #059669, #10b981, #34d399, #6ee7b7);
          border-radius: 24px 24px 0 0;
        }
        .fp-card-dots {
          position: absolute; inset: 0; pointer-events: none; border-radius: 24px;
          background-image: radial-gradient(circle, rgba(16,185,129,0.09) 1px, transparent 1px);
          background-size: 22px 22px;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, black 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, black 100%);
        }
        .fp-inner { position: relative; z-index: 2; }

        /* Icon circle */
        .fp-icon-wrap {
          width: 60px; height: 60px;
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          border-radius: 18px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 20px;
          box-shadow: 0 4px 16px rgba(16,185,129,0.2);
        }

        .fp-eyebrow {
          font-size: 10.5px; font-weight: 700;
          letter-spacing: 2px; text-transform: uppercase;
          color: #10b981; margin-bottom: 5px;
        }
        .fp-title {
          font-size: 26px; font-weight: 800;
          color: #0f172a; letter-spacing: -0.5px; margin-bottom: 6px;
        }
        .fp-sub {
          font-size: 13.5px; color: #475569; font-weight: 400;
          line-height: 1.6; margin-bottom: 26px;
        }

        /* Error */
        .fp-error {
          background: #fef2f2; border: 1px solid #fecaca;
          border-left: 3px solid #ef4444;
          color: #dc2626; font-size: 12.5px;
          padding: 10px 13px; border-radius: 9px; margin-bottom: 14px;
        }

        /* Field */
        .fp-label { font-size: 12px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 7px; }
        .fp-iw { position: relative; margin-bottom: 18px; }
        .fp-iico {
          position: absolute; left: 13px; top: 50%;
          transform: translateY(-50%); color: #9ca3af;
          display: flex; pointer-events: none;
        }
        .fp-input {
          width: 100%;
          padding: 13px 13px 13px 40px;
          border: 1.5px solid #e2e8f0;
          border-radius: 11px;
          background: rgba(255,255,255,0.9);
          color: #0f172a;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px; outline: none;
          transition: all 0.2s;
        }
        .fp-input::placeholder { color: #cbd5e1; }
        .fp-input:focus {
          border-color: #10b981;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(16,185,129,0.1);
        }

        /* Button */
        .fp-btn {
          width: 100%; padding: 13px;
          background: linear-gradient(135deg, #047857 0%, #10b981 100%);
          color: #fff; border: none; border-radius: 11px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px; font-weight: 700;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(16,185,129,0.4);
          transition: all 0.2s;
        }
        .fp-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(16,185,129,0.5);
        }
        .fp-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .fp-arrow { transition: transform 0.2s; }
        .fp-btn:hover:not(:disabled) .fp-arrow { transform: translateX(4px); }

        .fp-spin {
          width: 17px; height: 17px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          animation: fp-rot 0.7s linear infinite;
        }
        @keyframes fp-rot { to { transform: rotate(360deg); } }

        /* Back to login */
        .fp-back {
          display: flex; align-items: center; justify-content: center; gap: 6px;
          margin-top: 16px;
          font-size: 13px; font-weight: 600; color: #64748b;
          text-decoration: none; transition: color 0.2s;
        }
        .fp-back:hover { color: #059669; }

        /* ── SUCCESS STATE ── */
        .fp-success {
          text-align: center;
          opacity: 0;
          animation: fp-up 0.5s ease forwards;
        }
        .fp-success-icon {
          width: 68px; height: 68px;
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px;
          box-shadow: 0 4px 20px rgba(16,185,129,0.25);
        }
        .fp-success-title {
          font-size: 22px; font-weight: 800;
          color: #0f172a; margin-bottom: 10px;
        }
        .fp-success-sub {
          font-size: 13.5px; color: #475569;
          line-height: 1.65; margin-bottom: 6px;
        }
        .fp-success-email {
          font-size: 13.5px; font-weight: 700;
          color: #059669; margin-bottom: 28px;
        }
        .fp-success-note {
          font-size: 12px; color: #94a3b8;
          background: #f8fafc; border-radius: 10px;
          padding: 12px 16px; margin-bottom: 24px;
          border: 1px solid #f1f5f9;
          line-height: 1.6;
        }
        .fp-success-btn {
          width: 100%; padding: 13px;
          background: linear-gradient(135deg, #047857 0%, #10b981 100%);
          color: #fff; border: none; border-radius: 11px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px; font-weight: 700;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(16,185,129,0.4);
          transition: all 0.2s;
        }
        .fp-success-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(16,185,129,0.5);
        }
        .fp-resend {
          margin-top: 14px; font-size: 12.5px;
          color: #94a3b8; text-align: center;
        }
        .fp-resend button {
          background: none; border: none; cursor: pointer;
          color: #10b981; font-weight: 600; font-size: 12.5px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          padding: 0; transition: color 0.2s;
        }
        .fp-resend button:hover { color: #047857; text-decoration: underline; }

        /* Slide dots */
        .fp-dots {
          position: absolute; bottom: 22px; left: 50%;
          transform: translateX(-50%);
          display: flex; gap: 6px; z-index: 20;
        }
        .fp-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: rgba(255,255,255,0.5);
          border: none; cursor: pointer; transition: all 0.3s; padding: 0;
        }
        .fp-dot.on { background: #fff; width: 20px; border-radius: 3px; }

        @keyframes fp-up {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 500px) {
          .fp-card { width: 100%; margin: 0 16px; padding: 36px 24px 32px; }
        }
      `}</style>

      <div className="fp-root">

        {/* BG */}
        <div className="fp-bg">
          {bgImages.map((src, i) => (
            <div key={i}
              className={`fp-slide ${i === bgIdx ? 'on' : 'off'}`}
              style={{ backgroundImage: `url(${src})` }}
            />
          ))}
          <div className="fp-overlay" />
        </div>

        {/* Slide dots */}
        <div className="fp-dots">
          {bgImages.map((_, i) => (
            <button key={i} className={`fp-dot${i === bgIdx ? ' on' : ''}`} onClick={() => setBgIdx(i)} />
          ))}
        </div>

        {/* HEADER */}
        <header className="fp-header">
          <div className="fp-brand">
            <div className="fp-brand-icon">
              <GraduationCap size={20} color="white" />
            </div>
            <div>
              <div className="fp-brand-name">LuminaCore</div>
              <div className="fp-brand-sub">Smart Learning Hub</div>
            </div>
          </div>
          <div className="fp-header-tag">🔒 Secure Portal</div>
        </header>

        {/* CARD */}
        <div className="fp-card">
          <div className="fp-card-dots" />
          <div className="fp-inner">

            {!success ? (
              /* ── FORM STATE ── */
              <>
                <div className="fp-icon-wrap">
                  <Mail size={26} color="#059669" />
                </div>
                <p className="fp-eyebrow">Password Reset</p>
                <h2 className="fp-title">Forgot password?</h2>
                <p className="fp-sub">
                  No worries! Enter your registered email and we'll send you a reset link.
                </p>

                {error && <div className="fp-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                  <label className="fp-label">Email Address</label>
                  <div className="fp-iw">
                    <span className="fp-iico"><Mail size={15} /></span>
                    <input
                      className="fp-input"
                      type="email"
                      placeholder="you@school.edu.in"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <button className="fp-btn" type="submit" disabled={loading}>
                    {loading
                      ? <><div className="fp-spin" /> Sending…</>
                      : <>Send Reset Link <ArrowRight size={16} className="fp-arrow" /></>
                    }
                  </button>
                </form>

                <a href="/login" className="fp-back">
                  <ArrowLeft size={14} /> Back to Sign In
                </a>
              </>
            ) : (
              /* ── SUCCESS STATE ── */
              <div className="fp-success">
                <div className="fp-success-icon">
                  <CheckCircle size={32} color="#059669" />
                </div>
                <h2 className="fp-success-title">Check your email!</h2>
                <p className="fp-success-sub">We've sent a password reset link to:</p>
                <p className="fp-success-email">{email}</p>
                <div className="fp-success-note">
                  📬 Didn't receive it? Check your spam/junk folder. The link expires in <strong>15 minutes</strong>.
                </div>
                <button className="fp-success-btn" onClick={() => navigate('/login')}>
                  <ArrowLeft size={16} /> Back to Sign In
                </button>
                <p className="fp-resend">
                  Still no email?{' '}
                  <button onClick={() => { setSuccess(false); setEmail(''); }}>
                    Try again
                  </button>
                </p>
              </div>
            )}

          </div>
        </div>

      </div>
    </>
  );
};

export default ForgotPassword;
