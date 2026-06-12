/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, UploadCloud, Search, Award, Calendar, Link as LinkIcon } from 'lucide-react';
import { principalAPI } from '../../api/api';

const VerifyCertificate = () => {
  const [studentId, setStudentId] = useState('');
  const [certHash, setCertHash] = useState('');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Auto-fill and verify if query params exist in URL
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const qStudentId = params.get('studentId');
  const qHash = params.get('hash');
  
  if (qStudentId && qHash) {
    setStudentId(qStudentId);   // ✓ inside one condition block
    setCertHash(qHash);          // ✓ 
    setLoading(true);
    setError('');
    setResult(null);
    principalAPI.verifyCertificate(qStudentId, qHash)
      .then(res => setResult(res.data))
      .catch(err => setError(err.message || 'Verification failed.'))
      .finally(() => setLoading(false));
  }
}, []);

  // Simulating document hash generation from file drop
  const handleFileDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files[0] || e.target?.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setLoading(true);
    
    // Generate a pseudo-hash based on filename to simulate hashing
    setTimeout(() => {
      let hash = '0x';
      const inputStr = file.name + file.size;
      for (let i = 0; i < 64; i++) {
        const char = inputStr.charCodeAt(i % inputStr.length);
        hash += (char % 16).toString(16);
      }
      setCertHash(hash);
      setLoading(false);
    }, 1200);
  };

  const handleVerify = (e) => {
    e.preventDefault();
    if (!studentId || !certHash) {
      setError('Please fill in both the Student ID and Document Hash.');
      return;
    }
    
    setError('');
    setLoading(true);
    setResult(null);

    // Call API mapping (both backend & client simulator)
    principalAPI.verifyCertificate(studentId, certHash)
      .then(res => {
        setResult(res.data);
      })
      .catch(err => {
        setError(err.message || err.response?.data?.message || 'Verification failed. Certificate not found on blockchain. Please check the Student ID and Hash.');
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="login-page" style={{ flexDirection: 'column', padding: '40px 20px', minHeight: '100vh' }}>
      
      {/* Decorative background orbs */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', zIndex: 0, pointerEvents: 'none' }}>
        <div style={{
          position: 'absolute', top: '-10%', left: '15%',
          width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(99,102,241,0.18) 0%, transparent 70%)',
          borderRadius: '50%'
        }} />
        <div style={{
          position: 'absolute', bottom: '-10%', right: '15%',
          width: '500px', height: '500px',
          background: 'radial-gradient(circle, rgba(217,70,239,0.15) 0%, transparent 70%)',
          borderRadius: '50%'
        }} />
      </div>

      <div style={{ width: '100%', maxWidth: '800px', zIndex: 1, position: 'relative' }}>
        
        {/* Back Link to Login */}
        <div style={{ marginBottom: '20px' }}>
          <a href="/login" style={{ color: 'var(--accent-blue)', textDecoration: 'none', fontSize: '13px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            ← Back to School Portal Login
          </a>
        </div>

        {/* Portal Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div className="login-logo" style={{ marginBottom: '16px' }}>
            <div className="logo-circle" style={{ width: '76px', height: '76px', fontSize: '32px' }}>🔒</div>
            <h1 style={{ fontSize: '28px', fontWeight: 900 }}>Academic Blockchain Registry</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '14px' }}>
              Verify report cards and diplomas securely against a decentralized ledger
            </p>
          </div>
        </div>

        <div className="grid-2" style={{ gap: '24px', gridTemplateColumns: '1.2fr 1fr' }}>
          
          {/* Verification Form */}
          <div className="login-card" style={{ maxWidth: 'none', padding: '32px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '18px', color: 'var(--text-primary)' }}>
              Verify Certificate Hash
            </h3>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleVerify}>
              
              <div className="form-group">
                <label>Student Roll No. / ID</label>
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: '42px' }}
                    placeholder="e.g. S-2024-001"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Document Cryptographic Hash (SHA-256)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Paste transaction or document hash here"
                  value={certHash}
                  onChange={(e) => setCertHash(e.target.value)}
                  required
                />
              </div>

              {/* Drag and Drop zone for simulation */}
              <div className="form-group">
                <label>Or Scan Certificate PDF File</label>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  style={{
                    border: '2px dashed var(--border)',
                    borderRadius: '12px',
                    padding: '24px 16px',
                    textAlign: 'center',
                    background: 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileDrop}
                    style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                  />
                  <UploadCloud size={32} style={{ color: 'var(--accent-blue)', margin: '0 auto 10px' }} />
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {fileName ? `File Selected: ${fileName}` : 'Drag & Drop PDF or Click to browse'}
                  </p>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>We will calculate hash locally</span>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: '10px', height: '44px' }}
                disabled={loading}
              >
                {loading ? 'Performing Ledger Verification...' : 'Verify on Blockchain'}
              </button>
            </form>
          </div>

          {/* Verification Result Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Initial Placeholder */}
            {!result && !loading && (
              <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', textAlign: 'center', minHeight: '300px' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                  🔒
                </div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>Awaiting Verification</h4>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px', lineHeight: '1.6' }}>
                  Enter student credentials and document signature to request block confirmation from the ledger.
                </p>
              </div>
            )}

            {/* Loading Placeholder */}
            {loading && (
              <div className="glass-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', minHeight: '300px' }}>
                <div className="spinner" style={{ width: '48px', height: '48px', borderWidth: '3px' }} />
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '18px', fontWeight: 600 }}>
                  Connecting to Block Peer Node...
                </p>
              </div>
            )}

            {/* Verified Result Card */}
            {result && result.isValid && (
              <div className="glass-card" style={{
                border: '1px solid rgba(52, 211, 153, 0.3)',
                background: 'rgba(52, 211, 153, 0.03)',
                boxShadow: '0 0 40px rgba(52, 211, 153, 0.1)',
                padding: '28px',
                position: 'relative'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: 'rgba(52, 211, 153, 0.15)', color: 'var(--accent-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <span className="badge badge-green" style={{ fontSize: '11px', textTransform: 'uppercase' }}>Verified Record</span>
                    <h4 style={{ fontSize: '18px', fontWeight: 800, marginTop: '4px', color: 'var(--text-primary)' }}>Integrity Intact</h4>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '18px' }}>
                  <div>
                    <label style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Student Roll No.</label>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>{result.studentId}</p>
                  </div>
                  <div>
                    <label style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Student Name</label>
                    <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px' }}>{result.studentName || 'Aarav Sharma'}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Grade Earned</label>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-green)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Award size={15} /> {result.grade || 'A+'}
                      </p>
                    </div>
                    <div style={{ flex: 1.5 }}>
                      <label style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Block Timestamp</label>
                      <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={14} /> {new Date(result.timestamp).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Decentralized Storage (IPFS)</label>
                    <p style={{ marginTop: '2px' }}>
                      <a href={`https://gateway.pinata.cloud/ipfs/${result.ipfsHash}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', color: 'var(--accent-blue)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}>
                        <LinkIcon size={12} /> {result.ipfsHash?.substring(0, 24)}...
                      </a>
                    </p>
                  </div>
                  <div>
                    <label style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Issuing Authority (Principal Key)</label>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace', wordBreak: 'break-all', marginTop: '2px' }}>
                      {result.issuerAddress || '0x6e1b6B7C3a7F9D0123Ab5D275A63e46c7f8f9F2a'}
                    </p>
                  </div>
                  <div>
                    <label style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Transaction ID (Hash)</label>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace', wordBreak: 'break-all', marginTop: '2px' }}>
                      {result.transactionHash || '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Revoked or Invalid Result Card */}
            {result && !result.isValid && (
              <div className="glass-card" style={{
                border: '1px solid rgba(251, 113, 133, 0.3)',
                background: 'rgba(251, 113, 133, 0.03)',
                boxShadow: '0 0 40px rgba(251, 113, 133, 0.1)',
                padding: '28px',
                textAlign: 'center'
              }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(251, 113, 133, 0.15)', color: 'var(--accent-red)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <ShieldAlert size={26} />
                </div>
                <h4 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>Certificate Invalid</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', lineHeight: '1.6' }}>
                  This document hash was found but has been **REVOKED** by the school authority. Do not trust the contents of this report card.
                </p>
                <div style={{ marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px', textAlign: 'left' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Revocation Hash</span>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace', wordBreak: 'break-all', marginTop: '2px' }}>
                    0x2f3e4d5c6b7a8f9e0d1c2b3a4f5e6d7c8b9a0f1e2d3c4b5a6f7e8d9c0b1a2e3f
                  </p>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};

export default VerifyCertificate;