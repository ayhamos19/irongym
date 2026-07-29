import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { extractError } from '../api/client.js';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(extractError(err, 'Email ou mot de passe incorrect.')[0]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-fade pointer-events-none" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-[460px] card !p-11">
        <Link to="/" className="block text-center mb-2">
          <img src="/irongym-logo.png" alt="IronGym" className="h-14 mx-auto object-contain" />
        </Link>
        <p className="text-center text-text-muted text-sm mb-9">Bon retour ! Connectez-vous à votre espace</p>

        {error && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
            className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3 text-sm mb-5 flex items-center gap-2">
            <i className="fa-solid fa-circle-exclamation" /> {error}
          </motion.div>
        )}

        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="field-label">Adresse email</label>
            <div className="relative">
              <i className="fa-solid fa-envelope absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm" />
              <input type="email" required placeholder="exemple@email.com" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="field-input !pl-11" />
            </div>
          </div>
          <div>
            <label className="field-label">Mot de passe</label>
            <div className="relative">
              <i className="fa-solid fa-lock absolute left-4 top-1/2 -translate-y-1/2 text-text-muted text-sm" />
              <input type="password" required placeholder="••••••••" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="field-input !pl-11" />
            </div>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center !py-3.5 disabled:opacity-60">
            {busy ? <i className="fa-solid fa-spinner animate-spin" /> : <i className="fa-solid fa-right-to-bracket" />}
            Se connecter
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-text-muted">
          Pas encore membre ? <Link to="/signup" className="text-primary font-semibold hover:underline">Créer un compte</Link>
        </div>
      </motion.div>
    </div>
  );
}
