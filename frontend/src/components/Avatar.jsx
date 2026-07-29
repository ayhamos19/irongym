import { UPLOADS_BASE } from '../api/client.js';

export default function Avatar({ user, size = 36 }) {
  const style = { width: size, height: size, fontSize: size * 0.42 };
  if (user?.photo) {
    return (
      <div className="avatar" style={style}>
        <img src={`${UPLOADS_BASE}/uploads/${user.photo}`} alt={user.prenom} className="w-full h-full object-cover" />
      </div>
    );
  }
  return (
    <div className="avatar" style={style}>
      {(user?.prenom || 'U').charAt(0)}
    </div>
  );
}
