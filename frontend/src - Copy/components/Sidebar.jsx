import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, GraduationCap, BookOpen,
  ClipboardList, BarChart2, Bell, Calendar, LogOut,
  UserCheck, FileText, BookMarked, ChevronRight, Sparkles,
  Trophy, ShieldAlert, Sun, School, Compass
} from 'lucide-react';

const navConfig = {
  PRINCIPAL: {
    label: 'Principal',
    color: '#6366f1',
    sections: [
      {
        title: 'Overview',
        items: [
          { path: '/principal/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        ]
      },
      {
        title: 'Management',
        items: [
          { path: '/principal/teachers', icon: Users, label: 'Teachers' },
          { path: '/principal/students', icon: GraduationCap, label: 'Students' },
        ]
      },
      {
        title: 'Reports',
        items: [
       // { path: '/principal/attendance', icon: UserCheck, label: 'Attendance' },
          { path: '/principal/performance', icon: BarChart2, label: 'Performance' },
          { path: '/principal/timetable', icon: Calendar, label: 'Timetable' },
        ]
      },
      {
        title: 'Communication',
        items: [
          { path: '/principal/notices', icon: Bell, label: 'Notices' },
        ]
      }
    ]
  },
  TEACHER: {
    label: 'Teacher',
    color: '#06b6d4',
    sections: [
      {
        title: 'Overview',
        items: [
          { path: '/teacher/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { path: '/teacher/classes', icon: BookOpen, label: 'My Classes' },
        ]
      },
      {
        title: 'Academic',
        items: [
          { path: '/teacher/attendance', icon: UserCheck, label: 'Attendance' },
          { path: '/teacher/marks', icon: BarChart2, label: 'Marks' },
          { path: '/teacher/assignments', icon: ClipboardList, label: 'Assignments' },
          { path: '/teacher/quizzes', icon: Trophy, label: 'Live Quizzes' },
        ]
      },
      {
        title: 'Schedule',
        items: [
          { path: '/teacher/timetable', icon: Calendar, label: 'Timetable' },
          { path: '/teacher/notices', icon: Bell, label: 'Notices' },
        ]
      }
    ]
  },
  STUDENT: {
    label: 'Student',
    color: '#10b981',
    sections: [
      {
        title: 'Overview',
        items: [
          { path: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { path: '/student/profile', icon: GraduationCap, label: 'My Profile' },
        ]
      },
      {
        title: 'Academic',
        items: [
          { path: '/student/attendance', icon: UserCheck, label: 'Attendance' },
          { path: '/student/marks', icon: BarChart2, label: 'Results' },
          { path: '/student/assignments', icon: ClipboardList, label: 'Assignments' },
          { path: '/student/exams', icon: ShieldAlert, label: 'AI Proctored Exams' },
        ]
      },
      {
        title: 'Interactive Play',
        items: [
          { path: '/student/vr-lab', icon: Sparkles, label: '3D Virtual Lab' },
          { path: '/student/quiz-battle', icon: Trophy, label: 'Live Quiz Battle' },
        ]
      },
      {
        title: 'Info',
        items: [
          { path: '/student/timetable', icon: Calendar, label: 'Timetable' },
          { path: '/student/notices', icon: Bell, label: 'Notices' },
        ]
      }
    ]
  }
};

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('bg-theme') || 'bg-image';
  });

  const changeTheme = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('bg-theme', newTheme);
    document.body.className = newTheme;
  };

  if (!user) return null;

  const config = navConfig[user.role];
  const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <GraduationCap size={20} color="white" />
        </div>
        <div>
          <h2>LuminaCore</h2>
          <span>Smart Learning Hub</span>
        </div>
      </div>

      <div className="sidebar-user">
        <div className="avatar" style={{ background: `linear-gradient(135deg, ${config.color}, #8b5cf6)` }}>
          {initials}
        </div>
        <div className="user-info">
          <h4>{user.name || 'User'}</h4>
          <span>{config.label} Portal</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {config.sections.map((section, si) => (
          <div key={si}>
            <div className="nav-section-title">{section.title}</div>
            {section.items.map((item, ii) => (
              <NavLink
                key={ii}
                to={item.path}
                id={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <item.icon className="nav-icon" size={18} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div style={{ padding: '0 8px 12px 8px', marginBottom: '12px', borderBottom: '1px solid rgba(0, 0, 0, 0.05)' }}>
          <div style={{ fontSize: '9px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--text-muted)', marginBottom: '8px' }}>
            Background Theme
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[
              { id: 'bg-white', label: 'White', icon: Sun },
              { id: 'bg-image', label: 'School', icon: School },
              { id: 'bg-glass', label: 'Glow', icon: Sparkles }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => changeTheme(t.id)}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 4px',
                  borderRadius: '8px',
                  border: '1px solid',
                  borderColor: theme === t.id ? 'rgba(16, 185, 129, 0.35)' : 'rgba(0,0,0,0.06)',
                  background: theme === t.id ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(6, 182, 212, 0.05))' : 'rgba(255,255,255,0.6)',
                  color: theme === t.id ? '#047857' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '11px',
                  fontWeight: theme === t.id ? '700' : '500',
                  transition: 'all 0.2s',
                  outline: 'none'
                }}
              >
                <t.icon size={14} style={{ marginBottom: '2px' }} />
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout} id="logout-btn">
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
