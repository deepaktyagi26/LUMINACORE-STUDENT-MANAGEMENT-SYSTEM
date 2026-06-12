import React, { useEffect, useState } from 'react';
import { principalAPI } from '../../api/api';
import { Bell, Plus, Trash2, Megaphone } from 'lucide-react';
import Modal from '../../components/Modal';

const NOTICE_TYPES = ['GENERAL', 'URGENT', 'EXAM', 'EVENT', 'HOLIDAY'];

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', noticeType: 'GENERAL', targetAudience: 'ALL' });
  const [saving, setSaving] = useState(false);

  const fetchNotices = () => {
    principalAPI.getAllNotices()
      .then(res => {
        const data = res.data;
        if (Array.isArray(data)) setNotices(data);
        else if (data && Array.isArray(data.content)) setNotices(data.content);
        else if (data && Array.isArray(data.notices)) setNotices(data.notices);
        else setNotices([]);
      })
      .catch(() => setNotices([
        { noticeId: 1, title: 'Annual Sports Day', content: 'Annual sports day will be held on 15th June 2026. All students are requested to participate.', noticeType: 'EVENT', createdAt: '2026-06-01', targetAudience: 'ALL' },
        { noticeId: 2, title: 'Exam Schedule Released', content: 'Final exam schedule for class 9 and 10 has been released. Please check the notice board.', noticeType: 'EXAM', createdAt: '2026-06-02', targetAudience: 'STUDENTS' },
        { noticeId: 3, title: 'Staff Meeting', content: 'All teaching staff are required to attend a meeting on 5th June at 3 PM in the conference room.', noticeType: 'URGENT', createdAt: '2026-06-03', targetAudience: 'TEACHERS' },
        { noticeId: 4, title: 'Summer Holiday Notice', content: 'School will remain closed from 1st July to 15th July for summer holidays.', noticeType: 'HOLIDAY', createdAt: '2026-06-04', targetAudience: 'ALL' },
      ]))
      .finally(() => setLoading(false));
  };

  useEffect(fetchNotices, []);

  const handleCreate = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      await principalAPI.createNotice(form);
      setModal(false);
      setForm({ title: '', content: '', noticeType: 'GENERAL', targetAudience: 'ALL' });
      fetchNotices();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating notice');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notice?')) return;
    try {
      await principalAPI.deleteNotice(id);
      fetchNotices();
    } catch {
      alert('Error deleting notice');
    }
  };

  const typeColors = { GENERAL: 'badge-blue', URGENT: 'badge-red', EXAM: 'badge-yellow', EVENT: 'badge-green', HOLIDAY: 'badge-cyan' };
  const borderColors = { GENERAL: 'var(--accent-blue)', URGENT: 'var(--accent-red)', EXAM: 'var(--accent-yellow)', EVENT: 'var(--accent-green)', HOLIDAY: 'var(--accent-cyan)' };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Notices & Announcements</h1>
          <p>Publish and manage school-wide announcements</p>
        </div>
        <button type="button" id="create-notice-btn" className="btn btn-primary" onClick={() => setModal(true)}>
          <Plus size={16} /> Create Notice
        </button>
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <h4>{n.title}</h4>
                    <span className={`badge ${typeColors[n.noticeType] || 'badge-blue'}`}>{n.noticeType}</span>
                    <span className="badge badge-blue" style={{ fontSize: '10px' }}>{n.targetAudience}</span>
                  </div>
                  <p>{n.content}</p>
                  <div className="notice-meta">
                    <Bell size={12} />
                    <span>{new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                </div>
                <button type="button" className="btn btn-danger btn-sm" style={{ marginLeft: '16px', flexShrink: 0 }} onClick={() => handleDelete(n.noticeId)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Create New Notice"
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleCreate} disabled={saving}>{saving ? 'Publishing...' : 'Publish Notice'}</button>
          </>
        }
      >
        <div className="form-group"><label>Title</label><input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Notice title" /></div>
        <div className="form-group">
          <label>Content</label>
          <textarea className="form-control" rows={4} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Write the notice content..." style={{ resize: 'vertical' }} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Type</label>
            <select className="form-control" value={form.noticeType} onChange={e => setForm({ ...form, noticeType: e.target.value })}>
              {NOTICE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Target Audience</label>
            <select className="form-control" value={form.targetAudience} onChange={e => setForm({ ...form, targetAudience: e.target.value })}>
              <option value="ALL">All</option>
              <option value="TEACHERS">Teachers Only</option>
              <option value="STUDENTS">Students Only</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Notices;
