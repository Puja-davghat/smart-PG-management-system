import React from 'react';

const roleColors = {
  superAdmin: 'badge-danger',
  pgOwner: 'badge-primary',
  warden: 'badge-accent',
  student: 'badge-success',
  staff: 'badge-warning',
};

const roleLabels = {
  superAdmin: 'Super Admin',
  pgOwner: 'PG Owner',
  warden: 'Warden',
  student: 'Student',
  staff: 'Staff',
};

const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variantClass = `badge-${variant}`;
  return (
    <span className={`badge ${variantClass} ${className}`}>
      {children}
    </span>
  );
};

export const RoleBadge = ({ role }) => {
  return (
    <span className={`badge ${roleColors[role] || 'badge-gray'}`}>
      {roleLabels[role] || role}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const map = {
    active: { class: 'badge-success', dot: '🟢' },
    inactive: { class: 'badge-gray', dot: '⚪' },
    trial: { class: 'badge-warning', dot: '🟡' },
    expired: { class: 'badge-danger', dot: '🔴' },
    pending: { class: 'badge-warning', dot: '🟡' },
    resolved: { class: 'badge-success', dot: '🟢' },
    open: { class: 'badge-danger', dot: '🔴' },
    'in-progress': { class: 'badge-accent', dot: '🟣' },
  };
  const cfg = map[status] || { class: 'badge-gray', dot: '⚪' };
  return (
    <span className={`badge ${cfg.class}`}>
      <span>{cfg.dot}</span>
      <span className="capitalize">{status?.replace('-', ' ')}</span>
    </span>
  );
};

export default Badge;
