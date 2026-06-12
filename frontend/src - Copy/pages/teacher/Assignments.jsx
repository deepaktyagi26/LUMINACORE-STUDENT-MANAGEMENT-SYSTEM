import React, { useEffect, useState } from 'react';
import { teacherAPI } from '../../api/api';
import Modal from '../../components/Modal';
import { Plus, Trash2, Calendar, FileText, CheckCircle, Eye } from 'lucide-react';

const emptyAssignment = { title: '', description: '', classId: '', maxMarks: 100, dueDate: '' };

const TeacherAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyAssignment);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [submissionsModal, setSubmissionsModal] = useState({ open: false, list: [], title: '' });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const fetchAll = () => {
    setLoading(true);
    Promise.all([
      teacherAPI.getAssignments(),
      teacherAPI.getClasses()
    ])
      .then(([aRes, cRes]) => {
        setAssignments(Array.isArray(aRes.data) ? aRes.data : []);
        setClasses(Array.isArray(cRes.data) ? cRes.data : []);
      })
      .catch(() => {
        setAssignments([
          { assignmentId: 1, title: 'Calculus Assignment 1', description: 'Solve problems on limits and derivatives from Chapter 3.', className: 'Class 10', dueDate: '2026-06-10', maxMarks: 50 },
          { assignmentId: 2, title: 'Physics Lab Report', description: "Write a lab report on the Ohm's Law experiment.", className: 'Class 8', dueDate: '2026-06-08', maxMarks: 100 }
        ]);
        setClasses([
          { classId: 1, className: 'Class 8', subjectId: 101 },
          { classId: 2, className: 'Class 9', subjectId: 102 },
          { classId: 3, className: 'Class 10', subjectId: 103 }
        ]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(fetchAll, []);

  const handleCreate = async () => {
    if (!form.title.trim() || !form.classId || !form.dueDate) {
      showToast('Please fill Title, Class and Due Date');
      return;
    }
    setSaving(true);
    try {
      const selectedClassObj = classes.find(c => String(c.classId) === String(form.classId));
      const payload = {
        ...form,
        classId: parseInt(form.classId),
        subjectId: selectedClassObj ? selectedClassObj.subjectId : 101, // default subjectId if not found
        maxMarks: parseFloat(form.maxMarks || 100),
      };
      const res = await teacherAPI.createAssignment(payload);
      if (res?.data) {
        setAssignments(prev => [...prev, res.data]);
      }
      setModal(false);
      setForm(emptyAssignment);
      showToast('✅ Assignment created successfully!');
      fetchAll();
    } catch (err) {
      showToast('❌ Error creating assignment');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this assignment?')) return;
    try {
      await teacherAPI.deleteAssignment(id);
      setAssignments(prev => prev.filter(a => a.assignmentId !== id));
      showToast('🗑️ Assignment deleted');
    } catch {
      showToast('❌ Error deleting assignment');
    }
  };

  const handleViewSubmissions = (asm) => {
    teacherAPI.getSubmissions(asm.assignmentId)
      .then(res => {
        setSubmissionsModal({
          open: true,
          list: Array.isArray(res.data) ? res.data : [],
          title: asm.title
        });
      })
      .catch(() => {
        setSubmissionsModal({
          open: true,
          list: [
            { submissionId: 1, studentName: 'Anjali Mehta', submissionText: 'Here is my Calculus report.', marksAwarded: null, submissionDate: '2026-06-05' },
            { submissionId: 2, studentName: 'Rohan Verma', submissionText: 'Calculus assignment solution attached.', marksAwarded: 45, submissionDate: '2026-06-04' }
          ],
          title: asm.title
        });
      });
  };

  const daysLeft = (dueDate) => {
    const diff = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (diff < 0) return { label: 'Overdue', color: 'badge-red' };
    if (diff === 0) return { label: 'Due Today', color: 'badge-yellow' };
    return { label: `${diff} days left`, color: diff <= 2 ? 'badge-yellow' : 'badge-green' };
  };

  return (
    <div>
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: '12px', padding: '14px 20px',
          color: 'var(--text-primary)', fontSize: '14px', fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          animation: 'fadeIn 0.3s ease'
        }}>
          {toast}
        </div>
      )}

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Assignments</h1>
          <p>Create homework assignments and review student submissions</p>
        </div>
        <button id="create-assignment-btn" className="btn btn-primary" onClick={() => { setForm(emptyAssignment); setModal(true); }}>
          <Plus size={16} /> Create Assignment
        </button>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
        <>
          {/* Stats row */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '24px' }}>
            <div className="stat-card blue">
              <div className="icon-wrap" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent-blue)' }}>
                <FileText size={20} />
              </div>
              <div className="stat-value">{assignments.length}</div>
              <div className="stat-label">Total Assignments</div>
            </div>
            <div className="stat-card green">
              <div className="icon-wrap" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--accent-green)' }}>
                <CheckCircle size={20} />
              </div>
              <div className="stat-value">{assignments.filter(a => new Date(a.dueDate) >= new Date()).length}</div>
              <div className="stat-label">Active</div>
            </div>
            <div className="stat-card red">
              <div className="icon-wrap" style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--accent-red)' }}>
                <Calendar size={20} />
              </div>
              <div className="stat-value">{assignments.filter(a => new Date(a.dueDate) < new Date()).length}</div>
              <div className="stat-label">Overdue</div>
            </div>
          </div>

          {/* Assignment Cards */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
            {assignments.map(asm => {
              const due = daysLeft(asm.dueDate);
              return (
                <div key={asm.assignmentId} style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '16px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'border-color 0.2s',
                  gap: '16px'
                }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                      <h4 style={{ fontSize: '15px', fontWeight: 600, flex: 1, marginRight: '10px' }}>{asm.title}</h4>
                      <span className="badge badge-cyan">{asm.className}</span>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', minHeight: '40px', lineHeight: '1.5' }}>{asm.description}</p>
                    <div style={{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={13} /> {asm.dueDate}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <FileText size={13} /> Max: {asm.maxMarks} marks
                      </span>
                      <span className={`badge ${due.color}`} style={{ fontSize: '10px' }}>{due.label}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleViewSubmissions(asm)}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Eye size={13} /> View Submissions
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDelete(asm.assignmentId)}
                      style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
            {assignments.length === 0 && (
              <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
                <FileText size={40} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                <p>No assignments created yet. Click "Create Assignment" to add one.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* Create Assignment Modal */}
      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title="📝 Create New Assignment"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating...' : 'Create Assignment'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label>Assignment Title <span style={{ color: 'var(--accent-red)' }}>*</span></label>
          <input
            className="form-control"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Calculus Chapter 3 Assignment"
          />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea
            className="form-control"
            rows={3}
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the assignment requirements..."
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Select Class <span style={{ color: 'var(--accent-red)' }}>*</span></label>
            <select
              className="form-control"
              value={form.classId}
              onChange={e => setForm({ ...form, classId: e.target.value })}
            >
              <option value="">-- Select Class --</option>
              {classes.map(c => (
                <option key={c.classId} value={c.classId}>{c.className}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Max Marks</label>
            <input
              className="form-control"
              type="number"
              min="1"
              value={form.maxMarks}
              onChange={e => setForm({ ...form, maxMarks: e.target.value })}
            />
          </div>
        </div>
        <div className="form-group">
          <label>Due Date <span style={{ color: 'var(--accent-red)' }}>*</span></label>
          <input
            className="form-control"
            type="date"
            value={form.dueDate}
            onChange={e => setForm({ ...form, dueDate: e.target.value })}
          />
        </div>
      </Modal>

      {/* Submissions Modal */}
      <Modal
        isOpen={submissionsModal.open}
        onClose={() => setSubmissionsModal({ ...submissionsModal, open: false })}
        title={`📋 Submissions — ${submissionsModal.title}`}
        size="lg"
      >
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Submission</th>
                <th>Date</th>
                <th>Marks</th>
              </tr>
            </thead>
            <tbody>
              {submissionsModal.list.map(sub => (
                <tr key={sub.submissionId}>
                  <td><strong>{sub.studentName}</strong></td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub.submissionText}</td>
                  <td>{sub.submissionDate}</td>
                  <td>
                    {sub.marksAwarded !== null && sub.marksAwarded !== undefined
                      ? <span className="badge badge-green">{sub.marksAwarded}</span>
                      : <span className="badge badge-yellow">Pending</span>
                    }
                  </td>
                </tr>
              ))}
              {submissionsModal.list.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                    No submissions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
};

export default TeacherAssignments;
