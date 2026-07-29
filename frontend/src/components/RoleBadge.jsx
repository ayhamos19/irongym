const LABELS = { admin: 'Administrateur', subadmin: 'Sous-admin', membre: 'Membre' };
const CLASSES = { admin: 'badge-primary', subadmin: 'badge-warning', membre: 'badge-info' };

export default function RoleBadge({ role }) {
  return <span className={`badge ${CLASSES[role] || 'badge-info'}`}>{LABELS[role] || role}</span>;
}
