// eslint-disable-next-line no-unused-vars
import React, { useEffect, useState } from 'react';
import { teacherAPI } from '../../api/api';
import { Save, RefreshCw } from 'lucide-react';

const EXAM_TYPES = [
  { value: 'UNIT_TEST_1', label: 'Unit Test 1' },
  { value: 'UNIT_TEST_2', label: 'Unit Test 2' },
  { value: 'HALF_YEARLY', label: 'Half Yearly' },
  { value: 'FINAL', label: 'Final Exam' },
];

const TeacherMarks = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [examType, setExamType] = useState('UNIT_TEST_1');
  const [students, setStudents] = useState([]);
  const [marksData, setMarksData] = useState({});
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
          { classId: 1, className: 'Class 8', subjectId: 101, subjectName: 'Science' },
          { classId: 2, className: 'Class 9', subjectId: 102, subjectName: 'Mathematics' },
          { classId: 3, className: 'Class 10', subjectId: 103, subjectName: 'English' },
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
        setMarksData(prev => {
          const next = { ...prev };
          studList.forEach(s => {
            if (!next[s.studentId]) next[s.studentId] = { marksObtained: '', remarks: '' };
          });
          return next;
        });
      })
      .catch(() => {
        const mockStudents = [
          { studentId: 1, firstName: 'Anjali', lastName: 'Mehta' },
          { studentId: 2, firstName: 'Rohan', lastName: 'Verma' },
          { studentId: 3, firstName: 'Sneha', lastName: 'Patel' },
          { studentId: 4, firstName: 'Vikram', lastName: 'Aditya' },
          { studentId: 5, firstName: 'Priya', lastName: 'Sharma' },
        ];
        setStudents(mockStudents);
        const map = {};
        mockStudents.forEach(s => { map[s.studentId] = { marksObtained: '', remarks: '' }; });
        setMarksData(map);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedClass) {
      setMarksData({});
      loadStudents();
    }
  }, [selectedClass, examType]);

  const handleMarkChange = (studentId, field, val) => {
    setMarksData(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: val }
    }));
  };

  const handleSave = () => {
    const cls = classes.find(c => String(c.classId) === String(selectedClass)) || {};
    // Map student IDs to full student objects so we can attach names
    const marks = students
      .filter(s => marksData[s.studentId]?.marksObtained !== '' && marksData[s.studentId]?.marksObtained !== undefined)
      .map(s => ({
        studentId: parseInt(s.studentId),
        studentName: `${s.firstName} ${s.lastName}`,
        marksObtained: parseFloat(marksData[s.studentId]?.marksObtained || 0),
        remarks: marksData[s.studentId]?.remarks || ''
      }));

    if (marks.length === 0) {
      showToast('⚠️ Please enter marks for at least one student.');
      return;
    }

    const payload = {
      classId: parseInt(selectedClass),
      subjectId: cls.subjectId,
      subjectName: cls.subjectName || 'Subject',   // ← needed for localStorage key
      examType,
      maxMarks: 100,
      marks
    };

    setSaving(true);
    teacherAPI.uploadMarks(payload)
      .then(() => showToast('✅ Marks saved successfully! Students can now view their marks.'))
      .catch(err => showToast('❌ ' + (err?.response?.data?.message || 'Error saving marks')))
      .finally(() => setSaving(false));
  };

  const getGrade = (marks) => {
    const m = parseFloat(marks);
    if (isNaN(m) || marks === '') return '—';
    if (m >= 90) return 'A+';
    if (m >= 80) return 'A';
    if (m >= 70) return 'B+';
    if (m >= 60) return 'B';
    if (m >= 40) return 'C';
    return 'F';
  };

  const getGradeColor = (grade) => {
    if (grade === 'A+' || grade === 'A') return 'badge-green';
    if (grade === 'B+' || grade === 'B') return 'badge-blue';
    if (grade === 'C') return 'badge-yellow';
    if (grade === 'F') return 'badge-red';
    return '';
  };

  const selectedClassName = classes.find(c => String(c.classId) === String(selectedClass));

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
        <h1>Upload Student Marks</h1>
        <p>Enter exam marks for each student. Grades are calculated automatically.</p>
      </div>

      {/* Filter Bar */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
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
          <div className="form-group" style={{ margin: 0, minWidth: '200px' }}>
            <label style={{ fontSize: '11px' }}>Exam Type</label>
            <select
              className="form-control"
              value={examType}
              onChange={e => setExamType(e.target.value)}
            >
              {EXAM_TYPES.map(et => (
                <option key={et.value} value={et.value}>{et.label}</option>
              ))}
            </select>
          </div>
          <button
            className="btn btn-secondary"
            onClick={loadStudents}
            style={{ alignSelf: 'flex-end', height: '42px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Info strip */}
      {selectedClassName && (
        <div style={{
          padding: '12px 16px', marginBottom: '16px',
          background: 'rgba(99,102,241,0.08)', borderRadius: '10px',
          border: '1px solid rgba(99,102,241,0.2)',
          fontSize: '13px', color: 'var(--text-secondary)'
        }}>
          📋 Entering marks for <strong style={{ color: 'var(--text-primary)' }}>{selectedClassName.className}</strong> &nbsp;|&nbsp;
          Subject: <strong style={{ color: 'var(--text-primary)' }}>{selectedClassName.subjectName}</strong> &nbsp;|&nbsp;
          Exam: <strong style={{ color: 'var(--text-primary)' }}>{EXAM_TYPES.find(e => e.value === examType)?.label}</strong> &nbsp;|&nbsp;
          Max Marks: <strong style={{ color: 'var(--text-primary)' }}>100</strong>
        </div>
      )}

      {loading ? <div className="loading-screen"><div className="spinner" /></div> : (
        <div className="glass-card">
          <div className="table-container" style={{ marginBottom: '20px' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th style={{ width: '160px' }}>Marks (out of 100)</th>
                  <th style={{ width: '80px' }}>Grade</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, idx) => {
                  const grade = getGrade(marksData[s.studentId]?.marksObtained);
                  return (
                    <tr key={s.studentId}>
                      <td>{idx + 1}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '32px', height: '32px', borderRadius: '50%',
                            background: 'var(--gradient-main)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '12px', fontWeight: 700, flexShrink: 0
                          }}>
                            {s.firstName?.[0]}{s.lastName?.[0]}
                          </div>
                          <span style={{ fontWeight: 500 }}>{s.firstName} {s.lastName}</span>
                        </div>
                      </td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          className="form-control"
                          style={{ width: '100%' }}
                          value={marksData[s.studentId]?.marksObtained || ''}
                          onChange={e => handleMarkChange(s.studentId, 'marksObtained', e.target.value)}
                          placeholder="0 – 100"
                        />
                      </td>
                      <td>
                        {grade !== '—'
                          ? <span className={`badge ${getGradeColor(grade)}`}>{grade}</span>
                          : <span style={{ color: 'var(--text-muted)' }}>—</span>
                        }
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control"
                          value={marksData[s.studentId]?.remarks || ''}
                          onChange={e => handleMarkChange(s.studentId, 'remarks', e.target.value)}
                          placeholder="e.g. Excellent, Needs Improvement..."
                        />
                      </td>
                    </tr>
                  );
                })}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      No students found for this class.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving || students.length === 0}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '140px' }}
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save All Marks'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherMarks;
