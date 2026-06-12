import React, { useEffect, useState } from 'react';
import { teacherAPI } from '../../api/api';
import StatCard from '../../components/StatCard';
import { BookOpen, Users, ClipboardList, Clock } from 'lucide-react';

const TeacherDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teacherAPI.getDashboard()
      .then(res => setData(res.data))
      .catch(() => setData({
        totalClasses: 3,
        totalStudents: 120,
        activeAssignments: 4,
        pendingSubmissions: 15,
        todaySchedule: [
          { period: 1, className: 'Class 10', subject: 'Mathematics', time: '09:00 AM - 09:45 AM' },
          { period: 3, className: 'Class 9', subject: 'Mathematics', time: '10:45 AM - 11:30 AM' },
          { period: 5, className: 'Class 8', subject: 'Science', time: '01:30 PM - 02:15 PM' },
        ]
      }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Teacher Dashboard</h1>
        <p>Welcome back! Check your classes, schedule and assignments today.</p>
      </div>

      <div className="stats-grid">
        <StatCard icon={BookOpen} value={data.totalClasses} label="Assigned Classes" color="blue" />
        <StatCard icon={Users} value={data.totalStudents} label="Total Students" color="cyan" />
        <StatCard icon={ClipboardList} value={data.activeAssignments} label="Active Assignments" color="green" />
        <StatCard icon={Clock} value={data.pendingSubmissions} label="Pending Submissions" color="red" />
      </div>

      <div className="grid-2">
        <div className="glass-card">
          <h3>📅 Today's Timetable Schedule</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Class</th>
                  <th>Subject</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {data.todaySchedule?.map((sch, i) => (
                  <tr key={i}>
                    <td><strong>Period {sch.period}</strong></td>
                    <td>{sch.className}</td>
                    <td>{sch.subject}</td>
                    <td><span className="badge badge-blue">{sch.time}</span></td>
                  </tr>
                ))}
                {(!data.todaySchedule || data.todaySchedule.length === 0) && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                      No classes scheduled for today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="glass-card">
          <h3>⚡ Quick Actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '10px' }}>
            <a href="/teacher/attendance" className="btn btn-primary" style={{ textDecoration: 'none', justifyContent: 'center', textAlign: 'center' }}>Mark Attendance</a>
            <a href="/teacher/marks" className="btn btn-secondary" style={{ textDecoration: 'none', justifyContent: 'center', textAlign: 'center' }}>Upload Marks</a>
            <a href="/teacher/assignments" className="btn btn-secondary" style={{ textDecoration: 'none', justifyContent: 'center', textAlign: 'center' }}>Manage Assignments</a>
            <a href="/teacher/timetable" className="btn btn-secondary" style={{ textDecoration: 'none', justifyContent: 'center', textAlign: 'center' }}>View Full Timetable</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
