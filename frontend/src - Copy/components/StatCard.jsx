import React from 'react';

const StatCard = ({ icon: Icon, value, label, color = 'blue' }) => (
  <div className={`stat-card ${color}`}>
    <div className="icon-wrap">
      <Icon size={22} />
    </div>
    <div className="stat-value">{value ?? '—'}</div>
    <div className="stat-label">{label}</div>
  </div>
);

export default StatCard;
