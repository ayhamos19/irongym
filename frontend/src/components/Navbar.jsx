import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';

const navLink = ({ isActive }) =>
  `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200
   ${isActive ? 'text-primary bg-ink-card2' : 'text-text-muted hover:text-text hover:bg-ink-card2'}`;

export default function Navbar() {
  const { user, isAdmin, isOwnerAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-[1000] h-[70px] flex items-center justify-between px-6 md:px-10
                     bg-ink/90 backdrop-blur-xl border-b border-ink-border">
      <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-2">
        <img src="/irongym-logo.png" alt="IronGym" className="h-11 object-contain" />
      </Link>

      {user ? (
        <>
          <ul className="hidden lg:flex items-center gap-1">
            <li><NavLink to="/dashboard" className={navLink}><i className="fa-solid fa-chart-pie" /> Dashboard</NavLink></li>
            {isAdmin && <li><NavLink to="/admin" className={navLink}><i className="fa-solid fa-screwdriver-wrench" /> Admin</NavLink></li>}
            {isOwnerAdmin && <li><NavLink to="/subadmins" className={navLink}><i className="fa-solid fa-user-shield" /> Sous-admins</NavLink></li>}
            <li><NavLink to="/cours" className={navLink}><i className="fa-solid fa-calendar-days" /> Cours</NavLink></li>
            <li><NavLink to="/abonnements" className={navLink}><i className="fa-solid fa-id-card" /> Abonnements</NavLink></li>
            <li><NavLink to="/equipements" className={navLink}><i className="fa-solid fa-gear" /> Équipements</NavLink></li>
            {isAdmin && <li><NavLink to="/membres" className={navLink}><i className="fa-solid fa-users" /> Membres</NavLink></li>}
          </ul>

          <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
            <button className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-ink-card2 transition-colors">
              <Avatar user={user} />
              <span className="hidden sm:block text-sm font-medium">{user.prenom}</span>
              <i className="fa-solid fa-chevron-down text-[0.65rem] text-text-muted" />
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-1 w-52 bg-ink-card border border-ink-border rounded-xl overflow-hidden shadow-card"
                >
                  <Link to="/profil" className="flex items-center gap-2.5 px-4 py-3 text-sm text-text-muted hover:bg-ink-card2 hover:text-text">
                    <i className="fa-solid fa-user w-4" /> Mon Profil
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="flex items-center gap-2.5 px-4 py-3 text-sm text-text-muted hover:bg-ink-card2 hover:text-text">
                      <i className="fa-solid fa-screwdriver-wrench w-4" /> Page admin
                    </Link>
                  )}
                  <hr className="border-ink-border" />
                  <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-danger hover:bg-ink-card2 text-left">
                    <i className="fa-solid fa-right-from-bracket w-4" /> Déconnexion
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn btn-outline">Se connecter</Link>
          <Link to="/signup" className="btn btn-primary">S'inscrire</Link>
        </div>
      )}
    </nav>
  );
}
