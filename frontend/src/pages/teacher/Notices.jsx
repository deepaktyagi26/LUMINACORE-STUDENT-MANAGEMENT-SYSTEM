import React, { useEffect, useState } from 'react';
import { teacherAPI } from '../../api/api';
import { Bell, Megaphone } from 'lucide-react';

const TeacherNotices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teacherAPI.getNotices()
      .then(res => {
        const data = res.data;
        if (Array.isArray(data)) setNotices(data);
        else if (data && Array.isArray(data.content)) setNotices(data.content);
        else if (data && Array.isArray(data.notices)) setNotices(data.notices);
        else setNotices([]);
      })
      .catch(() => setNotices([
        { noticeId: 1, title: 'Annual Sports Day', content: 'Annual sports day will be held on 15th June 2026. All students and teachers are requested to participate.', noticeType: 'EVENT', createdAt: '2026-06-01' },
        { noticeId: 3, title: 'Staff Meeting', content: 'All teaching staff are required to attend a meeting on 5th June at 3 PM in the conference room.', noticeType: 'URGENT', createdAt: '2026-06-03' },
      ]))
      .finally(() => setLoading(false));
  }, []);

  const typeColors = { GENERAL: 'badge-blue', URGENT: 'badge-red', EXAM: 'badge-yellow', EVENT: 'badge-green', HOLIDAY: 'badge-cyan' };
  const borderColors = { GENERAL: 'var(--accent-blue)', URGENT: 'var(--accent-red)', EXAM: 'var(--accent-yellow)', EVENT: 'var(--accent-green)', HOLIDAY: 'var(--accent-cyan)' };

  return (
    <div>
      <div className="page-header">
        <h1>School Notices</h1>
        <p>View notices and updates published by the Principal</p>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
        <div>
          {notices.length === 0 && (
            <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
              <Megaphone size={40} style={{ color: 'var(--text-muted)', marginBottom: '12px' }} />
              <p style={{ color: 'var(--text-muted)' }}>No notices published yet</p>
            </div>
          )}
          {notices.map(n => (
            <div key={n.noticeId} className="notice-card" style={{ borderLeftColor: borderColors[n.noticeType] || 'var(--accent-blue)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <h4>{n.title}</h4>
                <span className={`badge ${typeColors[n.noticeType] || 'badge-blue'}`}>{n.noticeType}</span>
              </div>
              <p>{n.content}</p>
              <div className="notice-meta">
                <Bell size={12} />
                <span>{new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TeacherNotices;
