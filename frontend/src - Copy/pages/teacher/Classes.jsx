import React, { useEffect, useState } from 'react';
import { teacherAPI } from '../../api/api';
import { BookOpen, User } from 'lucide-react';

const TeacherClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teacherAPI.getClasses()
      .then(res => setClasses(Array.isArray(res.data) ? res.data : []))
      .catch(() => {
        const students = JSON.parse(localStorage.getItem('students') || '[]');
        const getCount = (className) => students.filter(s => s.className === className && s.isActive !== false).length;
        setClasses([
          { classId: 1, className: 'Class 8', subjectId: 101, subjectName: 'Science', studentCount: getCount('Class 8') },
          { classId: 2, className: 'Class 9', subjectId: 102, subjectName: 'Mathematics', studentCount: getCount('Class 9') },
          { classId: 3, className: 'Class 10', subjectId: 102, subjectName: 'Mathematics', studentCount: getCount('Class 10') },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Assigned Classes & Subjects</h1>
        <p>List of classes and subjects assigned to you for the current academic year</p>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        {classes.map((cls, idx) => (
          <div key={idx} className="stat-card blue" style={{ minHeight: '140px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>{cls.className}</h3>
                <p style={{ color: 'var(--accent-blue)', fontWeight: 600, marginTop: '4px', fontSize: '14px' }}>{cls.subjectName}</p>
              </div>
              <div className="icon-wrap" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent-blue)' }}>
                <BookOpen size={20} />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '20px', color: 'var(--text-secondary)', fontSize: '13px' }}>
              <User size={14} />
              <span>{cls.studentCount} Registered Students</span>
            </div>
          </div>
        ))}
        {classes.length === 0 && (
          <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No assigned classes found.
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherClasses;
