import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Lock, Mail, Shield, ArrowRight, GraduationCap, BookOpen, Users, Award } from 'lucide-react';

const Login = () => {
  const [form, setForm]         = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const { login }               = useAuth();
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
      const r = await login(form);
      if (r === 'PRINCIPAL') navigate('/principal/dashboard');
      else if (r === 'TEACHER') navigate('/teacher/dashboard');
      else if (r === 'STUDENT') navigate('/student/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  const fill = (email, password) => setForm({ email, password });

  const stats = [
    { icon: Users,    val: '2,400+', lbl: 'Students'  },
    { icon: BookOpen, val: '180+',   lbl: 'Courses'   },
    { icon: Award,    val: '98%',    lbl: 'Pass Rate'  },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .lx-root {
          position: fixed; inset: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          overflow: hidden;
          display: flex;
          align-items: stretch;
        }

        /* ── FULL BG ── */
        .lx-bg {
          position: absolute; inset: 0; z-index: 0;
        }
        .lx-slide {
          position: absolute; inset: 0;
          background-size: cover;
          background-position: center 30%;
          transition: opacity 2.2s ease-in-out;
        }
        .lx-slide.on  { opacity: 1; }
        .lx-slide.off { opacity: 0; }

        /* Darker overlay on the left side so white text is always readable */
        .lx-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(
            110deg,
            rgba(0,0,0,0.52) 0%,
            rgba(0,0,0,0.38) 45%,
            rgba(0,0,0,0.10) 100%
          );
        }

        /* ── HEADER ── */
        .lx-header {
          position: absolute;
          top: 0; left: 0; right: 0;
          z-index: 20;
          padding: 20px 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255,255,255,0.55);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.6);
          box-shadow: 0 2px 20px rgba(0,0,0,0.06);
        }
        .lx-brand {
          display: flex; align-items: center; gap: 11px;
        }
        .lx-brand-icon {
          width: 40px; height: 40px;
          background: linear-gradient(135deg, #059669, #34d399);
          border-radius: 11px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 14px rgba(16,185,129,0.35);
        }
        .lx-brand-name {
          font-size: 20px; font-weight: 800;
          color: #0f172a; letter-spacing: -0.5px;
        }
        .lx-brand-sub {
          font-size: 11px; font-weight: 500;
          color: #64748b; margin-left: 2px;
        }
        .lx-header-tag {
          font-size: 12px; font-weight: 600;
          color: #059669;
          background: rgba(16,185,129,0.1);
          border: 1px solid rgba(16,185,129,0.2);
          padding: 5px 14px; border-radius: 20px;
        }

        /* ── LAYOUT ── */
        .lx-body {
          position: relative; z-index: 10;
          flex: 1; display: flex;
          align-items: center;
          padding: 100px 60px 40px;
          gap: 48px;
        }

        /* ── LEFT INFO ── */
        .lx-info {
          flex: 1;
          opacity: 0;
          animation: lx-up 0.7s ease forwards 0.15s;
        }
        .lx-info-badge {
          display: inline-flex; align-items: center; gap: 7px;
          font-size: 11.5px; font-weight: 700;
          letter-spacing: 1.5px; text-transform: uppercase;
          color: #059669;
          background: rgba(255,255,255,0.85);
          border: 1px solid rgba(16,185,129,0.25);
          padding: 6px 14px; border-radius: 20px;
          margin-bottom: 22px;
          backdrop-filter: blur(8px);
        }
        .lx-info-badge::before {
          content: ''; width: 6px; height: 6px;
          border-radius: 50%;
          background: #10b981;
          animation: lx-pulse 2s infinite;
        }
        @keyframes lx-pulse {
          0%,100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.5; transform: scale(1.4); }
        }

        /* Strong white text with text-shadow for max readability */
        .lx-info-title {
          font-size: clamp(32px, 3.5vw, 52px);
          font-weight: 800;
          line-height: 1.12;
          color: #ffffff;
          letter-spacing: -1.5px;
          text-shadow: 0 2px 16px rgba(0,0,0,0.55), 0 1px 4px rgba(0,0,0,0.4);
          margin-bottom: 16px;
        }
        .lx-info-title em {
          font-style: normal;
          color: #6ee7b7;
          text-shadow: 0 2px 16px rgba(0,0,0,0.4);
        }
        .lx-info-sub {
          font-size: 15px; font-weight: 500;
          color: #ffffff;
          line-height: 1.65; max-width: 400px;
          text-shadow: 0 1px 8px rgba(0,0,0,0.5);
          margin-bottom: 36px;
          opacity: 0.92;
        }

        /* Stat pills */
        .lx-stats {
          display: flex; flex-wrap: wrap; gap: 12px;
          opacity: 0;
          animation: lx-up 0.7s ease forwards 0.3s;
        }
        .lx-stat {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,255,255,0.75);
          border: 1px solid rgba(255,255,255,0.9);
          backdrop-filter: blur(12px);
          border-radius: 14px;
          padding: 12px 18px;
          box-shadow: 0 4px 16px rgba(0,0,0,0.12);
        }
        .lx-stat-icon {
          width: 34px; height: 34px;
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          color: #059669;
        }
        .lx-stat-val {
          font-size: 18px; font-weight: 800;
          color: #0f172a; line-height: 1;
        }
        .lx-stat-lbl {
          font-size: 11px; font-weight: 600;
          color: #475569;
        }

        /* Testimonial card */
        .lx-quote {
          margin-top: 28px;
          background: rgba(255,255,255,0.75);
          border: 1px solid rgba(255,255,255,0.9);
          backdrop-filter: blur(16px);
          border-radius: 18px;
          padding: 20px 24px;
          max-width: 420px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.12);
          opacity: 0;
          animation: lx-up 0.7s ease forwards 0.45s;
        }
        .lx-quote-text {
          font-size: 13.5px; font-style: italic;
          color: #1e293b; line-height: 1.6; font-weight: 500;
        }
        .lx-quote-author {
          display: flex; align-items: center; gap: 10px;
          margin-top: 12px;
        }
        .lx-quote-av {
          width: 30px; height: 30px; border-radius: 50%;
          background: linear-gradient(135deg, #059669, #34d399);
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 700; color: #fff;
        }
        .lx-quote-name {
          font-size: 11.5px; font-weight: 700;
          color: #059669; text-transform: uppercase; letter-spacing: 0.5px;
        }

        /* ── RIGHT: Login Card ── */
        .lx-card {
          width: 420px; flex-shrink: 0;
          background: rgba(255,255,255,0.88);
          border: 1px solid rgba(255,255,255,0.95);
          backdrop-filter: blur(32px);
          -webkit-backdrop-filter: blur(32px);
          border-radius: 24px;
          padding: 40px 40px 36px;
          box-shadow:
            0 24px 64px rgba(0,0,0,0.18),
            0 0 0 1px rgba(255,255,255,0.7) inset;
          position: relative; overflow: hidden;
          opacity: 0;
          animation: lx-up 0.7s ease forwards 0.25s;
        }
        /* green top stripe */
        .lx-card::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #059669, #10b981, #34d399, #6ee7b7);
        }
        /* subtle dot bg inside card */
        .lx-card-dots {
          position: absolute; inset: 0; pointer-events: none;
          background-image: radial-gradient(circle, rgba(16,185,129,0.09) 1px, transparent 1px);
          background-size: 22px 22px;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, black 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, black 100%);
        }

        .lx-card-inner { position: relative; z-index: 2; }

        .lx-card-eyebrow {
          font-size: 10.5px; font-weight: 700;
          letter-spacing: 2px; text-transform: uppercase;
          color: #10b981; margin-bottom: 5px;
        }
        .lx-card-title {
          font-size: 26px; font-weight: 800;
          color: #0f172a; letter-spacing: -0.5px;
          margin-bottom: 4px;
        }
        .lx-card-sub {
          font-size: 13px; color: #475569;
          font-weight: 500; margin-bottom: 22px;
        }

        /* Error */
        .lx-error {
          background: #fef2f2; border: 1px solid #fecaca;
          border-left: 3px solid #ef4444;
          color: #dc2626; font-size: 12.5px;
          padding: 10px 13px; border-radius: 9px; margin-bottom: 14px;
        }

        /* Fields */
        .lx-field { margin-bottom: 15px; }
        .lx-label {
          font-size: 12px; font-weight: 700; color: #1e293b;
          display: block; margin-bottom: 7px;
        }
        .lx-iw { position: relative; }
        .lx-iico {
          position: absolute; left: 13px; top: 50%;
          transform: translateY(-50%); color: #9ca3af;
          display: flex; pointer-events: none;
        }
        .lx-input {
          width: 100%;
          padding: 12px 13px 12px 40px;
          border: 1.5px solid #e2e8f0;
          border-radius: 11px;
          background: rgba(255,255,255,0.9);
          color: #0f172a;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px; outline: none;
          transition: all 0.2s;
        }
        .lx-input::placeholder { color: #cbd5e1; }
        .lx-input:focus {
          border-color: #10b981;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(16,185,129,0.1);
        }
        .lx-eye {
          position: absolute; right: 12px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: #9ca3af; display: flex; transition: color 0.2s;
        }
        .lx-eye:hover { color: #10b981; }

        /* Submit */
        .lx-btn {
          width: 100%; padding: 13px;
          background: linear-gradient(135deg, #047857 0%, #10b981 100%);
          color: #fff; border: none; border-radius: 11px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px; font-weight: 700;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(16,185,129,0.4);
          transition: all 0.2s; margin-top: 4px;
        }
        .lx-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(16,185,129,0.5);
        }
        .lx-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .lx-arrow { transition: transform 0.2s; }
        .lx-btn:hover:not(:disabled) .lx-arrow { transform: translateX(4px); }
        .lx-spin {
          width: 17px; height: 17px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          animation: lx-rot 0.7s linear infinite;
        }
        @keyframes lx-rot { to { transform: rotate(360deg); } }

        /* Links — only forgot password now */
        .lx-links {
          display: flex; justify-content: flex-end;
          margin-top: 13px;
        }
        .lx-link {
          font-size: 12px; font-weight: 600;
          color: #10b981; text-decoration: none;
          transition: color 0.2s;
        }
        .lx-link:hover { color: #047857; text-decoration: underline; }

        /* Verify */
        .lx-verify {
          display: flex; align-items: center; justify-content: center; gap: 7px;
          margin-top: 12px; padding: 9px;
          border: 1.5px solid #e2e8f0; border-radius: 10px;
          text-decoration: none; font-size: 12.5px; font-weight: 600;
          color: #475569; background: rgba(255,255,255,0.8);
          transition: all 0.2s;
        }
        .lx-verify:hover { border-color: #10b981; color: #059669; background: rgba(240,253,244,0.8); }

        /* Divider */
        .lx-div {
          display: flex; align-items: center; gap: 10px;
          margin: 18px 0 12px;
        }
        .lx-div-line { flex: 1; height: 1px; background: #f1f5f9; }
        .lx-div-txt { font-size: 10px; color: #cbd5e1; font-weight: 700; letter-spacing: 1.5px; }

        /* Demo */
        .lx-demo-lbl {
          font-size: 10px; font-weight: 700; color: #94a3b8;
          text-transform: uppercase; letter-spacing: 1.2px; margin-bottom: 8px;
        }
        .lx-demo-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 7px; }
        .lx-demo-pill {
          padding: 8px 6px;
          border: 1.5px solid #e2e8f0; border-radius: 9px;
          background: rgba(255,255,255,0.9);
          color: #334155;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 12px; font-weight: 600;
          cursor: pointer; transition: all 0.2s; text-align: center; outline: none;
        }
        .lx-demo-pill:hover {
          border-color: #10b981; background: #f0fdf4; color: #047857;
          transform: translateY(-1px);
        }

        /* Slide dots */
        .lx-dots {
          position: absolute; bottom: 22px; left: 50%;
          transform: translateX(-50%);
          display: flex; gap: 6px; z-index: 20;
        }
        .lx-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: rgba(255,255,255,0.5);
          border: none; cursor: pointer; transition: all 0.3s; padding: 0;
        }
        .lx-dot.on { background: #fff; width: 20px; border-radius: 3px; }

        @keyframes lx-up {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 860px) {
          .lx-info { display: none; }
          .lx-body { justify-content: center; padding: 88px 20px 20px; }
          .lx-card { width: 100%; max-width: 420px; }
        }
      `}</style>

      <div className="lx-root">

        {/* ── FULL PAGE BG ── */}
        <div className="lx-bg">
          {bgImages.map((src, i) => (
            <div key={i}
              className={`lx-slide ${i === bgIdx ? 'on' : 'off'}`}
              style={{ backgroundImage: `url(${src})` }}
            />
          ))}
          <div className="lx-overlay" />
        </div>

        {/* Slide dots */}
        <div className="lx-dots">
          {bgImages.map((_, i) => (
            <button key={i} className={`lx-dot${i === bgIdx ? ' on' : ''}`} onClick={() => setBgIdx(i)} />
          ))}
        </div>

        {/* ── HEADER ── */}
        <header className="lx-header">
          <div className="lx-brand">
            <div className="lx-brand-icon">
              <GraduationCap size={20} color="white" />
            </div>
            <div>
              <div className="lx-brand-name">LuminaCore</div>
              <div className="lx-brand-sub">Smart Learning Hub</div>
            </div>
          </div>
          <div className="lx-header-tag">🔒 Secure Portal</div>
        </header>

        {/* ── BODY ── */}
        <div className="lx-body">

          {/* LEFT INFO */}
          <div className="lx-info">
            <div className="lx-info-badge">Smart Learning Hub</div>
            <h1 className="lx-info-title">
              Welcome to<br />
              <em>LuminaCore</em><br />
              Portal
            </h1>
            <p className="lx-info-sub">
              Your unified gateway to learning management, attendance tracking, marks entry, and blockchain-verified academic records.
            </p>

            <div className="lx-stats">
              {stats.map((s, i) => (
                <div key={i} className="lx-stat">
                  <div className="lx-stat-icon"><s.icon size={16} /></div>
                  <div>
                    <div className="lx-stat-val">{s.val}</div>
                    <div className="lx-stat-lbl">{s.lbl}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lx-quote">
              <p className="lx-quote-text">
                "LuminaCore has transformed our school management — blockchain publishing makes records secure, transparent, and instantly verifiable."
              </p>
              <div className="lx-quote-author">
                <div className="lx-quote-av">PM</div>
                <span className="lx-quote-name">Dr. Priya Menon, Principal</span>
              </div>
            </div>
          </div>

          {/* RIGHT CARD */}
          <div className="lx-card">
            <div className="lx-card-dots" />
            <div className="lx-card-inner">
              <p className="lx-card-eyebrow">Portal Access</p>
              <h2 className="lx-card-title">Welcome back 👋</h2>
              <p className="lx-card-sub">Sign in to your LuminaCore account</p>

              {error && <div className="lx-error">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="lx-field">
                  <label className="lx-label">Email Address</label>
                  <div className="lx-iw">
                    <span className="lx-iico"><Mail size={15} /></span>
                    <input className="lx-input" type="email" placeholder="you@school.edu.in"
                      value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                  </div>
                </div>
                <div className="lx-field">
                  <label className="lx-label">Password</label>
                  <div className="lx-iw">
                    <span className="lx-iico"><Lock size={15} /></span>
                    <input className="lx-input"
                      type={showPass ? 'text' : 'password'}
                      placeholder="••••••••"
                      style={{ paddingRight: '42px' }}
                      value={form.password}
                      onChange={e => setForm({...form, password: e.target.value})} required />
                    <button type="button" className="lx-eye" onClick={() => setShowPass(!showPass)}>
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <button className="lx-btn" type="submit" disabled={loading}>
                  {loading
                    ? <><div className="lx-spin" /> Signing in…</>
                    : <>Sign In <ArrowRight size={16} className="lx-arrow" /></>
                  }
                </button>
              </form>

              <div className="lx-links">
                <a href="/forgot-password" className="lx-link">Forgot password?</a>
              </div>

              <a href="/verify-certificate" className="lx-verify">
                <Shield size={13} style={{color:'#10b981'}} />
                Public Verification Portal
              </a>

              <div className="lx-div">
                <div className="lx-div-line" />
                <span className="lx-div-txt">QUICK DEMO</span>
                <div className="lx-div-line" />
              </div>

              <p className="lx-demo-lbl">Try a demo account</p>
              <div className="lx-demo-grid">
                {[
                  { label: '🏫 Principal', user: 'principal@greenfield.edu.in', pass: 'Password@123' },
                  { label: '👨‍🏫 Teacher',  user: 'rajan@greenfield.edu.in',     pass: 'Password@123' },
                  { label: '🎓 Student',   user: 'aarav@greenfield.edu.in',     pass: 'Password@123' },
                ].map((d, i) => (
                  <button key={i} className="lx-demo-pill" onClick={() => fill(d.user, d.pass)}>
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default Login;
