import React, { useEffect, useState } from 'react';
import { principalAPI } from '../../api/api';
import Modal from '../../components/Modal';
import { Calendar } from 'lucide-react';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7];

const DEFAULT_TIMES = {
  1: { start: '08:00', end: '08:45' },
  2: { start: '08:45', end: '09:30' },
  3: { start: '09:45', end: '10:30' },
  4: { start: '10:30', end: '11:15' },
  5: { start: '11:30', end: '12:15' },
  6: { start: '12:15', end: '13:00' },
  7: { start: '13:00', end: '13:45' }
};

const PrincipalTimetable = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  
  // Teachers and Subjects lookup lists
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  
  // Modal states
  const [assignModal, setAssignModal] = useState({ open: false, day: '', period: null, slot: null });
  const [form, setForm] = useState({ teacherId: '', subjectId: '', startTime: '', endTime: '', roomNumber: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    principalAPI.getAllClasses()
      .then(res => {
        const clsList = Array.isArray(res.data) ? res.data : [];
        setClasses(clsList);
        if (clsList.length > 0) setSelectedClass(clsList[0].classId);
      })
      .catch(() => {
        setClasses([{ classId: 1, name: 'Class 8' }, { classId: 2, name: 'Class 9' }, { classId: 3, name: 'Class 10' }]);
        setSelectedClass(1);
      })
      .finally(() => setLoading(false));

    // Fetch teachers
    principalAPI.getAllTeachers()
      .then(res => {
        const data = res.data;
        if (Array.isArray(data)) setTeachers(data);
        else if (data && Array.isArray(data.content)) setTeachers(data.content);
        else if (data && Array.isArray(data.teachers)) setTeachers(data.teachers);
      })
      .catch(() => {});

    // Fetch subjects
    principalAPI.getAllSubjects()
      .then(res => {
        if (Array.isArray(res.data)) setSubjects(res.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    principalAPI.getTimetable(selectedClass, 1)
      .then(res => {
        setTimetable(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        setTimetable([
          { classId: 1, dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'Mathematics', teacherName: 'Ramesh Kumar', startTime: '09:00', endTime: '09:45' },
          { classId: 1, dayOfWeek: 'MONDAY', periodNumber: 2, subjectName: 'Science', teacherName: 'Priya Sharma', startTime: '09:45', endTime: '10:30' },
          { classId: 1, dayOfWeek: 'TUESDAY', periodNumber: 1, subjectName: 'English', teacherName: 'Amit Singh', startTime: '09:00', endTime: '09:45' },
          { classId: 2, dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'Science', teacherName: 'Priya Sharma', startTime: '09:00', endTime: '09:45' },
          { classId: 2, dayOfWeek: 'TUESDAY', periodNumber: 2, subjectName: 'Mathematics', teacherName: 'Ramesh Kumar', startTime: '09:45', endTime: '10:30' },
          { classId: 3, dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'English', teacherName: 'Amit Singh', startTime: '09:00', endTime: '09:45' },
          { classId: 3, dayOfWeek: 'WEDNESDAY', periodNumber: 3, subjectName: 'Mathematics', teacherName: 'Ramesh Kumar', startTime: '11:30', endTime: '12:15' },
        ]);
      });
  }, [selectedClass]);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const filteredTimetable = timetable;

  const getSlot = (day, period) => {
    return filteredTimetable.find(t => t.dayOfWeek === day && t.periodNumber === period);
  };

  const handleSlotClick = (day, period, slot) => {
    const defaultTimes = DEFAULT_TIMES[period] || { start: '08:00', end: '08:45' };
    
    let tId = '';
    if (slot && slot.teacherName) {
      const foundT = teachers.find(t => `${t.firstName} ${t.lastName}`.trim() === slot.teacherName || t.fullName === slot.teacherName);
      if (foundT) tId = foundT.teacherId;
    }
    if (!tId && teachers.length > 0) tId = teachers[0].teacherId;

    let sId = '';
    if (slot && slot.subjectName) {
      const foundS = subjects.find(s => s.name === slot.subjectName);
      if (foundS) sId = foundS.subjectId;
    }
    if (!sId && subjects.length > 0) sId = subjects[0].subjectId;

    setForm({
      teacherId: tId,
      subjectId: sId,
      startTime: slot?.startTime || defaultTimes.start,
      endTime: slot?.endTime || defaultTimes.end,
      roomNumber: slot?.roomNumber || 'R-101'
    });

    setAssignModal({
      open: true,
      day,
      period,
      slot
    });
  };

  const handleSaveSlot = async (e) => {
    if (e) e.preventDefault();
    if (!form.teacherId || !form.subjectId || !form.startTime || !form.endTime) {
      alert('Please fill out all fields.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        classId: parseInt(selectedClass),
        subjectId: parseInt(form.subjectId),
        teacherId: parseInt(form.teacherId),
        dayOfWeek: assignModal.day,
        periodNumber: assignModal.period,
        startTime: form.startTime,
        endTime: form.endTime,
        roomNumber: form.roomNumber
      };

      await principalAPI.assignTimetableSlot(payload);
      setAssignModal({ open: false, day: '', period: null, slot: null });
      
      // Reload class timetable
      principalAPI.getTimetable(selectedClass, 1).then(res => {
        setTimetable(Array.isArray(res.data) ? res.data : []);
      });
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving timetable slot');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Weekly Timetable</h1>
        <p>View and manage weekly academic schedule. Click any cell to assign or update slots.</p>
      </div>

      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="toolbar" style={{ margin: 0 }}>
          <div className="form-group" style={{ margin: 0, minWidth: '200px' }}>
            <label style={{ fontSize: '11px' }}>Select Class</label>
            <select className="form-control" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              {classes.map(c => <option key={c.classId} value={c.classId}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="glass-card" style={{ overflowX: 'auto' }}>
        <div className="timetable-grid" style={{ minWidth: '800px' }}>
          <div className="tt-header">Day / Period</div>
          {PERIODS.map(p => <div key={p} className="tt-header">Period {p}</div>)}

          {DAYS.map(day => (
            <React.Fragment key={day}>
              <div className="tt-period-label">{day.substring(0, 3)}</div>
              {PERIODS.map(period => {
                const slot = getSlot(day, period);
                return (
                  <div
                    key={period}
                    className={slot ? "tt-slot" : "tt-empty"}
                    onClick={() => handleSlotClick(day, period, slot)}
                    style={{ cursor: 'pointer', transition: 'all 0.2s ease', position: 'relative' }}
                    title={slot ? "Edit Slot" : "Assign Slot"}
                  >
                    {slot ? (
                      <>
                        <span className="subject">{slot.subjectName}</span>
                        <span className="teacher">{slot.teacherName}</span>
                        <span className="time">{slot.startTime} - {slot.endTime}</span>
                        {slot.roomNumber && <span className="room" style={{ fontSize: '9px', opacity: 0.6, display: 'block', marginTop: '2px' }}>Room: {slot.roomNumber}</span>}
                      </>
                    ) : (
                      <span className="add-text" style={{ fontSize: '10px', color: 'var(--text-muted)', opacity: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                        + Assign
                      </span>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Assign Timetable Slot Modal */}
      <Modal
        isOpen={assignModal.open}
        onClose={() => setAssignModal({ open: false, day: '', period: null, slot: null })}
        title={`📅 Timetable Slot: ${assignModal.day} (Period ${assignModal.period})`}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setAssignModal({ open: false, day: '', period: null, slot: null })}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={handleSaveSlot} disabled={saving}>
              {saving ? 'Saving...' : 'Save Slot'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label>Select Subject</label>
          <select className="form-control" value={form.subjectId} onChange={e => setForm({ ...form, subjectId: e.target.value })}>
            <option value="">-- Select Subject --</option>
            {subjects.map(s => <option key={s.subjectId} value={s.subjectId}>{s.name} ({s.code})</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Select Teacher</label>
          <select className="form-control" value={form.teacherId} onChange={e => setForm({ ...form, teacherId: e.target.value })}>
            <option value="">-- Select Teacher --</option>
            {teachers.map(t => <option key={t.teacherId} value={t.teacherId}>{t.firstName} {t.lastName}</option>)}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Start Time</label>
            <input type="time" className="form-control" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} />
          </div>
          <div className="form-group">
            <label>End Time</label>
            <input type="time" className="form-control" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} />
          </div>
        </div>

        <div className="form-group">
          <label>Room Number</label>
          <input className="form-control" value={form.roomNumber} onChange={e => setForm({ ...form, roomNumber: e.target.value })} placeholder="e.g. R-101" />
        </div>
      </Modal>
    </div>
  );
};

export default PrincipalTimetable;
