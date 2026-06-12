import React, { useEffect, useState } from 'react';
import { principalAPI } from '../../api/api';
import { UserCheck, Search, Calendar } from 'lucide-react';

const PrincipalAttendance = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(localStorage.getItem('latestAttendanceDate') || new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [classLoading, setClassLoading] = useState(true);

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
      .finally(() => setClassLoading(false));
  }, []);

  const handleFetchReport = () => {
    if (!selectedClass) return;
    setLoading(true);
    principalAPI.getAttendanceReport(selectedClass, selectedDate)
      .then(res => setReport(res.data))
      .catch(() => {
        setReport({
          presentCount: 22,
          absentCount: 3,
          lateCount: 1,
          attendanceRate: 84.6,
          students: [
            { studentId: 1, firstName: 'Anjali', lastName: 'Mehta', status: 'PRESENT' },
            { studentId: 2, firstName: 'Rohan', lastName: 'Verma', status: 'ABSENT' },
            { studentId: 3, firstName: 'Sneha', lastName: 'Patel', status: 'PRESENT' },
            { studentId: 4, firstName: 'Vikram', lastName: 'Aditya', status: 'LATE' },
            { studentId: 5, firstName: 'Rahul', lastName: 'Sharma', status: 'PRESENT' }
          ]
        });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedClass) handleFetchReport();
  }, [selectedClass, selectedDate]);

  if (classLoading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Attendance Reports</h1>
        <p>Monitor daily student attendance records across classes</p>
      </div>

      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div className="toolbar" style={{ margin: 0 }}>
          <div className="form-group" style={{ margin: 0, minWidth: '200px' }}>
            <label style={{ fontSize: '11px' }}>Select Class</label>
            <select className="form-control" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              {classes.map(c => <option key={c.classId} value={c.classId}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0, minWidth: '200px' }}>
            <label style={{ fontSize: '11px' }}>Select Date</label>
            <input type="date" className="form-control" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleFetchReport} style={{ alignSelf: 'flex-end', height: '42px' }}>
            Fetch Report
          </button>
        </div>
      </div>

      {loading ? <div className="loading-screen"><div className="spinner" /></div> : report ? (
        <div>
          <div className="stats-grid">
            <div className="stat-card green">
              <div className="icon-wrap" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--accent-green)' }}>
                <UserCheck size={22} />
              </div>
              <div className="stat-value">{report.presentCount}</div>
              <div className="stat-label">Present</div>
            </div>
            <div className="stat-card red">
              <div className="icon-wrap" style={{ background: 'rgba(239,68,68,0.15)', color: 'var(--accent-red)' }}>
                <UserCheck size={22} />
              </div>
              <div className="stat-value">{report.absentCount}</div>
              <div className="stat-label">Absent</div>
            </div>
            <div className="stat-card yellow">
              <div className="icon-wrap" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--accent-yellow)' }}>
                <UserCheck size={22} />
              </div>
              <div className="stat-value">{report.lateCount}</div>
              <div className="stat-label">Late</div>
            </div>
            <div className="stat-card blue">
              <div className="icon-wrap" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent-blue)' }}>
                <UserCheck size={22} />
              </div>
              <div className="stat-value">{report.attendanceRate}%</div>
              <div className="stat-label">Attendance Rate</div>
            </div>
          </div>

          <div className="glass-card">
            <h3>Students Attendance List</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.students?.map((s, idx) => (
                    <tr key={s.studentId}>
                      <td>{idx + 1}</td>
                      <td>{s.firstName} {s.lastName}</td>
                      <td>
                        <span className={`badge ${s.status === 'PRESENT' ? 'badge-green' : s.status === 'ABSENT' ? 'badge-red' : 'badge-yellow'}`}>
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(!report.students || report.students.length === 0) && (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
                        No records found for this date.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default PrincipalAttendance;
