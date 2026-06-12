import React, { useEffect, useState } from 'react';
import { teacherAPI } from '../../api/api';
import { Save, RefreshCw, UserCheck, UserX, Clock } from 'lucide-react';

const TeacherAttendance = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [classesLoading, setClassesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    teacherAPI.getClasses()
      .then(res => {
        const clsList = Array.isArray(res.data) ? res.data : [];
        setClasses(clsList);
        if (clsList.length > 0) setSelectedClass(String(clsList[0].classId));
      })
      .catch(() => {
        const fallback = [
          { classId: 1, className: 'Class 8', subjectName: 'Science' },
          { classId: 2, className: 'Class 9', subjectName: 'Mathematics' },
          { classId: 3, className: 'Class 10', subjectName: 'English' },
        ];
        setClasses(fallback);
        setSelectedClass('1');
      })
      .finally(() => setClassesLoading(false));
  }, []);

  const loadStudents = () => {
    if (!selectedClass) return;
    setLoading(true);
    teacherAPI.getStudents(selectedClass)
      .then(res => {
        const studList = Array.isArray(res.data) ? res.data : [];
        setStudents(studList);
        // Restore previously saved attendance from localStorage
        const savedKey = `attendance_${selectedClass}_${date}`;
        const savedEntries = JSON.parse(localStorage.getItem(savedKey) || 'null');
        setAttendance(prev => {
          const next = { ...prev };
          studList.forEach(s => {
            if (savedEntries) {
              const saved = savedEntries.find(e => e.studentId === s.studentId);
              next[s.studentId] = saved ? saved.status : 'PRESENT';
            } else if (!next[s.studentId]) {
              next[s.studentId] = 'PRESENT';
            }
          });
          return next;
        });
      })
      .catch(() => {
        const mockStudList = [
          { studentId: 1, firstName: 'Anjali', lastName: 'Mehta' },
          { studentId: 2, firstName: 'Rohan', lastName: 'Verma' },
          { studentId: 3, firstName: 'Sneha', lastName: 'Patel' },
          { studentId: 4, firstName: 'Vikram', lastName: 'Aditya' },
          { studentId: 5, firstName: 'Priya', lastName: 'Kapoor' },
        ];
        setStudents(mockStudList);
        const savedKey = `attendance_${selectedClass}_${date}`;
        const savedEntries = JSON.parse(localStorage.getItem(savedKey) || 'null');
        const map = {};
        mockStudList.forEach(s => {
          const saved = savedEntries?.find(e => e.studentId === s.studentId);
          map[s.studentId] = saved ? saved.status : 'PRESENT';
        });
        setAttendance(map);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedClass) {
      setAttendance({});
      loadStudents();
    }
  }, [selectedClass, date]);

  const handleToggle = (studentId, status) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status) => {
    const next = {};
    students.forEach(s => { next[s.studentId] = status; });
    setAttendance(next);
  };

  const handleSave = () => {
    setSaving(true);
    // Include student names so localStorage can store by name (ID mismatch fallback)
    const records = students.map(s => ({
      studentId: s.studentId,
      studentName: `${s.firstName} ${s.lastName}`,
      status: attendance[s.studentId] || 'PRESENT'
    }));
    const payload = { classId: parseInt(selectedClass), date, records };

    teacherAPI.submitAttendance(payload)
      .then(() => showToast('✅ Attendance saved successfully!'))
      .catch(err => showToast('❌ ' + (err?.response?.data?.message || 'Error saving attendance')))
      .finally(() => setSaving(false));
  };

  const presentCount = Object.values(attendance).filter(s => s === 'PRESENT').length;
  const absentCount = Object.values(attendance).filter(s => s === 'ABSENT').length;
  const lateCount = Object.values(attendance).filter(s => s === 'LATE').length;
  const totalCount = students.length;
  const pct = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(0) : 0;

  if (classesLoading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      {toast && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', zIndex: 9999,
          background: 'var(--bg-card)', border: '1px solid var(--border)',
          borderRadius: '12px', padding: '14px 20px',
          color: 'var(--text-primary)', fontSize: '14px', fontWeight: 500,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)'
        }}>
          {toast}
        </div>
      )}

      <div className="page-header">
        <h1>Mark Student Attendance</h1>
        <p>Record daily attendance for your assigned classes</p>
      </div>

      {/* Filters */}
      <div className="glass-card" style={{ marginBottom: '20px' }}>
        <div className="toolbar" style={{ margin: 0, flexWrap: 'wrap', gap: '16px' }}>
          <div className="form-group" style={{ margin: 0, minWidth: '200px' }}>
            <label style={{ fontSize: '11px' }}>Select Class</label>
            <select
              className="form-control"
              value={selectedClass}
              onChange={e => setSelectedClass(e.target.value)}
            >
              {classes.map(c => (
                <option key={c.classId} value={c.classId}>
                  {c.className} — {c.subjectName}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0, minWidth: '180px' }}>
            <label style={{ fontSize: '11px' }}>Date</label>
            <input
              type="date"
              className="form-control"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
          <button
            className="btn btn-secondary"
            onClick={loadStudents}
            style={{ alignSelf: 'flex-end', height: '42px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} /> Reload
          </button>
        </div>
      </div>

      {/* Stats */}
      {students.length > 0 && (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '20px' }}>
          <div className="stat-card green">
            <div className="icon-wrap" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--accent-green)' }}>
              <UserCheck size={20} />
            </div>
            <div className="stat-value">{presentCount}</div>
            <div className="stat-label">Present</div>
          </div>
          <div className="stat-card red">
            <div className="icon-wrap" style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--accent-red)' }}>
              <UserX size={20} />
            </div>
            <div className="stat-value">{absentCount}</div>
            <div className="stat-label">Absent</div>
          </div>
          <div className="stat-card yellow">
            <div className="icon-wrap" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--accent-yellow)' }}>
              <Clock size={20} />
            </div>
            <div className="stat-value">{lateCount}</div>
            <div className="stat-label">Late</div>
          </div>
          <div className="stat-card blue">
            <div className="icon-wrap" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent-blue)' }}>
              <UserCheck size={20} />
            </div>
            <div className="stat-value">{pct}%</div>
            <div className="stat-label">Present Rate</div>
          </div>
        </div>
      )}

      {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px' }}>
            <h3>Students ({students.length})</h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => handleMarkAll('PRESENT')} style={{ color: 'var(--accent-green)' }}>
                ✅ All Present
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => handleMarkAll('ABSENT')} style={{ color: 'var(--accent-red)' }}>
                ❌ All Absent
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px', marginBottom: '24px' }}>
            {students.map(s => {
              const status = attendance[s.studentId] || 'PRESENT';
              return (
                <div key={s.studentId} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: 'var(--bg-secondary)', borderRadius: '12px', padding: '12px 16px',
                  border: `1px solid ${status === 'PRESENT' ? 'rgba(16,185,129,0.3)' : status === 'ABSENT' ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.3)'}`,
                  transition: 'border-color 0.2s'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '36px', height: '36px', borderRadius: '50%',
                      background: status === 'PRESENT' ? 'linear-gradient(135deg,#10b981,#059669)' : status === 'ABSENT' ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#f59e0b,#d97706)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '13px', fontWeight: 700, color: 'white', flexShrink: 0
                    }}>
                      {s.firstName?.[0]}{s.lastName?.[0]}
                    </div>
                    <span style={{ fontWeight: 500, fontSize: '14px' }}>{s.firstName} {s.lastName}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {['PRESENT', 'ABSENT', 'LATE'].map(st => (
                      <button
                        key={st}
                        onClick={() => handleToggle(s.studentId, st)}
                        style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '10px',
                          fontWeight: 600,
                          letterSpacing: '0.3px',
                          transition: 'all 0.2s',
                          background: status === st
                            ? st === 'PRESENT' ? '#10b981' : st === 'ABSENT' ? '#ef4444' : '#f59e0b'
                            : 'rgba(255,255,255,0.05)',
                          color: status === st ? 'white' : 'var(--text-muted)'
                        }}
                      >
                        {st === 'PRESENT' ? 'P' : st === 'ABSENT' ? 'A' : 'L'}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {students.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
              No students found for this class.
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving || students.length === 0}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '160px' }}
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAttendance;
