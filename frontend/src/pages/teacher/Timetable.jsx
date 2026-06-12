import React, { useEffect, useState } from 'react';
import { teacherAPI } from '../../api/api';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const PERIODS = [1, 2, 3, 4, 5, 6, 7];

const TeacherTimetable = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    teacherAPI.getTimetable()
      .then(res => setTimetable(Array.isArray(res.data) ? res.data : []))
      .catch(() => {
        setTimetable([
          { dayOfWeek: 'MONDAY', periodNumber: 1, subjectName: 'Science', className: 'Class 8', startTime: '09:00', endTime: '09:45' },
          { dayOfWeek: 'MONDAY', periodNumber: 3, subjectName: 'Mathematics', className: 'Class 10', startTime: '10:45', endTime: '11:30' },
          { dayOfWeek: 'WEDNESDAY', periodNumber: 2, subjectName: 'Science', className: 'Class 8', startTime: '09:45', endTime: '10:30' },
          { dayOfWeek: 'FRIDAY', periodNumber: 4, subjectName: 'Mathematics', className: 'Class 9', startTime: '11:30', endTime: '12:15' }
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const getSlot = (day, period) => {
    return timetable.find(t => t.dayOfWeek === day && t.periodNumber === period);
  };

  return (
    <div>
      <div className="page-header">
        <h1>Teacher Weekly Schedule</h1>
        <p>Monitor your weekly class schedule</p>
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
                return slot ? (
                  <div key={period} className="tt-slot">
                    <span className="subject">{slot.subjectName}</span>
                    <span className="teacher">{slot.className}</span>
                    <span className="time">{slot.startTime} - {slot.endTime}</span>
                  </div>
                ) : (
                  <div key={period} className="tt-empty" />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeacherTimetable;
