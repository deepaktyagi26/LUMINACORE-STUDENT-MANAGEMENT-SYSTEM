import React, { useEffect, useState } from 'react';
import { studentAPI } from '../../api/api';
import { User, Mail, Phone, Calendar, MapPin } from 'lucide-react';

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentAPI.getProfile()
      .then(res => setProfile(res.data))
      .catch(() => setProfile({
        firstName: 'Anjali',
        lastName: 'Mehta',
        email: 'anjali@student.com',
        phoneNumber: '9111111111',
        dateOfBirth: '2010-05-15',
        gender: 'FEMALE',
        parentName: 'Suresh Mehta',
        parentPhone: '9888888888',
        address: '123, Green Avenue, Mumbai',
        admissionNumber: 'SCH2026102',
        className: 'Class 10'
      }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const DetailItem = ({ icon: Icon, label, value }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: 'rgba(99,102,241,0.08)', display: 'flex', alignItems: 'center', justifyCenter: 'center', justifyContent: 'center', color: 'var(--accent-blue)', flexShrink: 0 }}>
        <Icon size={18} />
      </div>
      <div>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
        <span style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: 500 }}>{value || '—'}</span>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Personal and academic records profile information</p>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '1fr 2fr' }}>
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '30px' }}>
          <div style={{
            width: '100px', height: '100px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-violet))',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 800,
            boxShadow: '0 8px 30px rgba(99,102,241,0.3)', marginBottom: '16px'
          }}>
            {profile.firstName[0]}{profile.lastName[0]}
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 700 }}>{profile.firstName} {profile.lastName}</h2>
          <p style={{ color: 'var(--accent-blue)', fontSize: '13px', fontWeight: 600, marginTop: '4px' }}>Admission No: {profile.admissionNumber}</p>
          <span className="badge badge-green" style={{ marginTop: '12px' }}>{profile.className}</span>
        </div>

        <div className="glass-card">
          <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '12px', marginBottom: '16px' }}>Student Profile Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'x 24px' }}>
            <DetailItem icon={Mail} label="Email Address" value={profile.email} />
            <DetailItem icon={Phone} label="Phone Number" value={profile.phoneNumber} />
            <DetailItem icon={Calendar} label="Date of Birth" value={profile.dateOfBirth} />
            <DetailItem icon={User} label="Gender" value={profile.gender} />
            <DetailItem icon={User} label="Parent's Name" value={profile.parentName} />
            <DetailItem icon={Phone} label="Parent's Phone" value={profile.parentPhone} />
          </div>
          <div style={{ marginTop: '8px' }}>
            <DetailItem icon={MapPin} label="Permanent Address" value={profile.address} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;
