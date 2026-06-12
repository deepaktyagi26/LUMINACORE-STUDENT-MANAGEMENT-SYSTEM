import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, GraduationCap, ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { authAPI } from '../../api/api'; // adjust path if needed

const ResetPassword = () => {
  const [searchParams]          = useSearchParams();
  const token                   = searchParams.get('token');
  const navigate                = useNavigate();

  const [form, setForm]         = useState({ password: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState(false);
  const [loading, setLoading]   = useState(false);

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

  // Token missing
  useEffect(() => {
    if (!token) setError('Invalid or missing reset token. Please request a new password reset.');
  }, [token]);

  const passwordStrength = (pwd) => {
    if (!pwd) return null;
    if (pwd.length < 6) return { level: 1, label: 'Too short', color: '#ef4444' };
    if (pwd.length < 8) return { level: 2, label: 'Weak', color: '#f97316' };
    if (!/[A-Z]/.test(pwd) || !/[0-9]/.test(pwd)) return { level: 3, label: 'Fair', color: '#eab308' };
    if (!/[^A-Za-z0-9]/.test(pwd)) return { level: 4, label: 'Good', color: '#22c55e' };
    return { level: 5, label: 'Strong', color: '#059669' };
  };
  const strength = passwordStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!strength || strength.level < 3) {
      setError('Password is too weak. Use at least 8 characters with uppercase and numbers.');
      return;
    }
    setLoading(true);
    try {
      await authAPI.resetPassword({ token, newPassword: form.password });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. Link may have expired. Please request a new one.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .rp-root {
          position: fixed; inset: 0;
          font-family: 'Plus Jakarta Sans', sans-serif;
          overflow: hidden;
          display: flex; align-items: center; justify-content: center;
        }

        .rp-bg { position: absolute; inset: 0; z-index: 0; }
        .rp-slide {
          position: absolute; inset: 0;
          background-size: cover; background-position: center 30%;
          transition: opacity 2.2s ease-in-out;
        }
        .rp-slide.on  { opacity: 1; }
        .rp-slide.off { opacity: 0; }
        .rp-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(110deg, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.38) 45%, rgba(0,0,0,0.10) 100%);
        }

        .rp-header {
          position: absolute; top: 0; left: 0; right: 0; z-index: 20;
          padding: 20px 40px;
          display: flex; align-items: center; justify-content: space-between;
          background: rgba(255,255,255,0.55);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.6);
          box-shadow: 0 2px 20px rgba(0,0,0,0.06);
        }
        .rp-brand { display: flex; align-items: center; gap: 11px; }
        .rp-brand-icon {
          width: 40px; height: 40px;
          background: linear-gradient(135deg, #059669, #34d399);
          border-radius: 11px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 14px rgba(16,185,129,0.35);
        }
        .rp-brand-name { font-size: 20px; font-weight: 800; color: #0f172a; letter-spacing: -0.5px; }
        .rp-brand-sub  { font-size: 11px; font-weight: 500; color: #64748b; }
        .rp-header-tag {
          font-size: 12px; font-weight: 600; color: #059669;
          background: rgba(16,185,129,0.1);
          border: 1px solid rgba(16,185,129,0.2);
          padding: 5px 14px; border-radius: 20px;
        }

        .rp-card {
          position: relative; z-index: 10;
          width: 460px;
          background: rgba(255,255,255,0.88);
          border: 1px solid rgba(255,255,255,0.95);
          backdrop-filter: blur(32px);
          border-radius: 24px;
          padding: 44px 40px 40px;
          box-shadow: 0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(255,255,255,0.7) inset;
          opacity: 0;
          animation: rp-up 0.6s ease forwards 0.1s;
        }
        .rp-card::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #059669, #10b981, #34d399, #6ee7b7);
          border-radius: 24px 24px 0 0;
        }
        .rp-card-dots {
          position: absolute; inset: 0; pointer-events: none; border-radius: 24px;
          background-image: radial-gradient(circle, rgba(16,185,129,0.09) 1px, transparent 1px);
          background-size: 22px 22px;
          mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, black 100%);
          -webkit-mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, black 100%);
        }
        .rp-inner { position: relative; z-index: 2; }

        .rp-icon-wrap {
          width: 60px; height: 60px;
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          border-radius: 18px;
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 20px;
          box-shadow: 0 4px 16px rgba(16,185,129,0.2);
        }
        .rp-eyebrow {
          font-size: 10.5px; font-weight: 700;
          letter-spacing: 2px; text-transform: uppercase;
          color: #10b981; margin-bottom: 5px;
        }
        .rp-title {
          font-size: 26px; font-weight: 800;
          color: #0f172a; letter-spacing: -0.5px; margin-bottom: 6px;
        }
        .rp-sub {
          font-size: 13.5px; color: #475569;
          line-height: 1.6; margin-bottom: 26px;
        }

        .rp-error {
          background: #fef2f2; border: 1px solid #fecaca;
          border-left: 3px solid #ef4444;
          color: #dc2626; font-size: 12.5px;
          padding: 10px 13px; border-radius: 9px; margin-bottom: 16px;
          display: flex; align-items: flex-start; gap: 8px;
        }

        .rp-field { margin-bottom: 16px; }
        .rp-label { font-size: 12px; font-weight: 700; color: #1e293b; display: block; margin-bottom: 7px; }
        .rp-iw { position: relative; }
        .rp-iico {
          position: absolute; left: 13px; top: 50%;
          transform: translateY(-50%); color: #9ca3af;
          display: flex; pointer-events: none;
        }
        .rp-input {
          width: 100%;
          padding: 12px 42px 12px 40px;
          border: 1.5px solid #e2e8f0;
          border-radius: 11px;
          background: rgba(255,255,255,0.9);
          color: #0f172a;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px; outline: none;
          transition: all 0.2s;
        }
        .rp-input::placeholder { color: #cbd5e1; }
        .rp-input:focus {
          border-color: #10b981; background: #fff;
          box-shadow: 0 0 0 4px rgba(16,185,129,0.1);
        }
        .rp-input.match  { border-color: #22c55e; }
        .rp-input.nomatch { border-color: #ef4444; }
        .rp-eye {
          position: absolute; right: 12px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: #9ca3af; display: flex; transition: color 0.2s;
        }
        .rp-eye:hover { color: #10b981; }

        /* Strength bar */
        .rp-strength { margin-top: 8px; }
        .rp-strength-bars {
          display: flex; gap: 4px; margin-bottom: 4px;
        }
        .rp-strength-bar {
          flex: 1; height: 3px; border-radius: 2px;
          background: #e2e8f0; transition: background 0.3s;
        }
        .rp-strength-label {
          font-size: 11px; font-weight: 600; text-align: right;
        }

        /* Match hint */
        .rp-match-hint {
          font-size: 11.5px; font-weight: 500;
          margin-top: 6px; display: flex; align-items: center; gap: 5px;
        }

        .rp-btn {
          width: 100%; padding: 13px;
          background: linear-gradient(135deg, #047857 0%, #10b981 100%);
          color: #fff; border: none; border-radius: 11px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px; font-weight: 700;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(16,185,129,0.4);
          transition: all 0.2s; margin-top: 6px;
        }
        .rp-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 28px rgba(16,185,129,0.5);
        }
        .rp-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .rp-spin {
          width: 17px; height: 17px; border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff;
          animation: rp-rot 0.7s linear infinite;
        }
        @keyframes rp-rot { to { transform: rotate(360deg); } }

        .rp-back {
          display: flex; align-items: center; justify-content: center; gap: 6px;
          margin-top: 16px;
          font-size: 13px; font-weight: 600; color: #64748b;
          text-decoration: none; transition: color 0.2s; cursor: pointer;
          background: none; border: none; width: 100%;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }
        .rp-back:hover { color: #059669; }

        /* Success */
        .rp-success { text-align: center; opacity: 0; animation: rp-up 0.5s ease forwards; }
        .rp-success-icon {
          width: 72px; height: 72px;
          background: linear-gradient(135deg, #d1fae5, #a7f3d0);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px;
          box-shadow: 0 4px 20px rgba(16,185,129,0.25);
        }
        .rp-success-title { font-size: 24px; font-weight: 800; color: #0f172a; margin-bottom: 10px; }
        .rp-success-sub { font-size: 14px; color: #475569; line-height: 1.65; margin-bottom: 28px; }
        .rp-success-btn {
          width: 100%; padding: 13px;
          background: linear-gradient(135deg, #047857 0%, #10b981 100%);
          color: #fff; border: none; border-radius: 11px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 15px; font-weight: 700; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(16,185,129,0.4);
          transition: all 0.2s;
        }
        .rp-success-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(16,185,129,0.5); }

        .rp-dots {
          position: absolute; bottom: 22px; left: 50%; transform: translateX(-50%);
          display: flex; gap: 6px; z-index: 20;
        }
        .rp-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: rgba(255,255,255,0.5);
          border: none; cursor: pointer; transition: all 0.3s; padding: 0;
        }
        .rp-dot.on { background: #fff; width: 20px; border-radius: 3px; }

        @keyframes rp-up {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 500px) {
          .rp-card { width: 100%; margin: 0 16px; padding: 36px 24px 32px; }
        }
      `}</style>

      <div className="rp-root">
        <div className="rp-bg">
          {bgImages.map((src, i) => (
            <div key={i} className={`rp-slide ${i === bgIdx ? 'on' : 'off'}`}
              style={{ backgroundImage: `url(${src})` }} />
          ))}
          <div className="rp-overlay" />
        </div>

        <div className="rp-dots">
          {bgImages.map((_, i) => (
            <button key={i} className={`rp-dot${i === bgIdx ? ' on' : ''}`} onClick={() => setBgIdx(i)} />
          ))}
        </div>

        <header className="rp-header">
          <div className="rp-brand">
            <div className="rp-brand-icon"><GraduationCap size={20} color="white" /></div>
            <div>
              <div className="rp-brand-name">LuminaCore</div>
              <div className="rp-brand-sub">Smart Learning Hub</div>
            </div>
          </div>
          <div className="rp-header-tag">🔒 Secure Portal</div>
        </header>

        <div className="rp-card">
          <div className="rp-card-dots" />
          <div className="rp-inner">

            {!success ? (
              <>
                <div className="rp-icon-wrap">
                  <Lock size={26} color="#059669" />
                </div>
                <p className="rp-eyebrow">Set New Password</p>
                <h2 className="rp-title">Reset Password</h2>
                <p className="rp-sub">Choose a strong new password for your account.</p>

                {error && (
                  <div className="rp-error">
                    <XCircle size={15} style={{flexShrink:0, marginTop:1}} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  {/* New Password */}
                  <div className="rp-field">
                    <label className="rp-label">New Password</label>
                    <div className="rp-iw">
                      <span className="rp-iico"><Lock size={15} /></span>
                      <input
                        className="rp-input"
                        type={showPass ? 'text' : 'password'}
                        placeholder="Min. 8 characters"
                        value={form.password}
                        onChange={e => setForm({...form, password: e.target.value})}
                        required
                      />
                      <button type="button" className="rp-eye" onClick={() => setShowPass(!showPass)}>
                        {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {/* Strength meter */}
                    {form.password && strength && (
                      <div className="rp-strength">
                        <div className="rp-strength-bars">
                          {[1,2,3,4,5].map(lvl => (
                            <div key={lvl} className="rp-strength-bar"
                              style={{ background: lvl <= strength.level ? strength.color : '#e2e8f0' }} />
                          ))}
                        </div>
                        <div className="rp-strength-label" style={{ color: strength.color }}>
                          {strength.label}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="rp-field">
                    <label className="rp-label">Confirm Password</label>
                    <div className="rp-iw">
                      <span className="rp-iico"><Lock size={15} /></span>
                      <input
                        className={`rp-input ${
                          form.confirmPassword
                            ? form.password === form.confirmPassword ? 'match' : 'nomatch'
                            : ''
                        }`}
                        type={showConf ? 'text' : 'password'}
                        placeholder="Re-enter password"
                        value={form.confirmPassword}
                        onChange={e => setForm({...form, confirmPassword: e.target.value})}
                        required
                      />
                      <button type="button" className="rp-eye" onClick={() => setShowConf(!showConf)}>
                        {showConf ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    {form.confirmPassword && (
                      <div className="rp-match-hint" style={{
                        color: form.password === form.confirmPassword ? '#22c55e' : '#ef4444'
                      }}>
                        {form.password === form.confirmPassword
                          ? <><CheckCircle size={13} /> Passwords match</>
                          : <><XCircle size={13} /> Passwords do not match</>
                        }
                      </div>
                    )}
                  </div>

                  <button className="rp-btn" type="submit" disabled={loading || !token}>
                    {loading
                      ? <><div className="rp-spin" /> Resetting…</>
                      : <>Reset Password</>
                    }
                  </button>
                </form>

                <button className="rp-back" onClick={() => navigate('/login')}>
                  <ArrowLeft size={14} /> Back to Sign In
                </button>
              </>
            ) : (
              <div className="rp-success">
                <div className="rp-success-icon">
                  <CheckCircle size={34} color="#059669" />
                </div>
                <h2 className="rp-success-title">Password Reset!</h2>
                <p className="rp-success-sub">
                  Your password has been updated successfully.<br />
                  You can now sign in with your new password.
                </p>
                <button className="rp-success-btn" onClick={() => navigate('/login')}>
                  <ArrowLeft size={16} /> Go to Sign In
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
};

export default ResetPassword;
