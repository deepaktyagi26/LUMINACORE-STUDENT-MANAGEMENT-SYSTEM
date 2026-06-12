// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import { studentAPI } from '../../api/api';
import Modal from '../../components/Modal';
// eslint-disable-next-line no-unused-vars
import { Calendar, FileText, Upload } from 'lucide-react';

const StudentAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({ open: false, asm: null });
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchAssignments = () => {
    studentAPI.getAssignments()
      .then(res => setAssignments(Array.isArray(res.data) ? res.data : []))
      .catch(() => setAssignments([
        { assignmentId: 1, title: 'Calculus Assignment 1', description: 'Solve problems on limits and derivatives from Chapter 3.', subjectName: 'Mathematics', dueDate: '2026-06-10', maxMarks: 50, submitted: false, marksAwarded: null },
        { assignmentId: 2, title: 'Physics Lab Report', description: 'Write a lab report on the Ohm\'s Law experiment.', subjectName: 'Science', dueDate: '2026-06-08', maxMarks: 100, submitted: true, marksAwarded: 85 }
      ]))
      .finally(() => setLoading(false));
  };

  useEffect(fetchAssignments, []);

const handleSubmit = () => {
  setSubmitting(true);
  studentAPI.submitAssignment(modal.asm.assignmentId, { 
    remarks: text,
    fileUrl: null 
  })
    .then(() => {
      alert('Assignment submitted successfully!');
      setModal({ open: false, asm: null });
      setText('');
      fetchAssignments();
    })
    .catch(err => {
      alert(err.response?.data?.message || 'Error submitting');
    })
    .finally(() => setSubmitting(false));
};

  return (
    <div>
      <div className="page-header">
        <h1>My Assignments</h1>
        <p>Manage your school homework assignments and submit solutions</p>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
          {assignments.map(asm => (
            <div key={asm.assignmentId} className="assignment-card" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 600 }}>{asm.title}</h4>
                  <span className="badge badge-blue">{asm.subjectName}</span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '10px', minHeight: '40px' }}>{asm.description}</p>
                <div style={{ marginTop: '16px', display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14} /> Due: {asm.dueDate}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><FileText size={14} /> Max Marks: {asm.maxMarks}</span>
                </div>
              </div>
              <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {asm.submitted ? (
                  <span className="badge badge-green">Submitted (Grade: {asm.marksAwarded ?? 'Not Graded'})</span>
                ) : (
                  <button className="btn btn-primary btn-sm" onClick={() => setModal({ open: true, asm })}>Submit Assignment</button>
                )}
              </div>
            </div>
          ))}
          {assignments.length === 0 && (
            <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No assignments assigned.
            </div>
          )}
        </div>
      )}

      <Modal isOpen={modal.open} onClose={() => setModal({ open: false, asm: null })} title={`Submit: ${modal.asm?.title}`}>
        <div className="form-group">
          <label>Submission Text / Answer Link</label>
          <textarea
            className="form-control"
            rows={5}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Type your submission details or paste your drive links here..."
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button className="btn btn-secondary" onClick={() => setModal({ open: false, asm: null })}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Now'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default StudentAssignments;
