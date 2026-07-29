import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { extractError } from '../api/client.js';

const SEXE = [
  ['non_precise', 'Non précisé'],
  ['homme', 'Homme'],
  ['femme', 'Femme'],
  ['autre', 'Autre'],
];
const OBJECTIF = [
  ['remise_en_forme', 'Remise en forme'],
  ['perte_de_poids', 'Perte de poids'],
  ['prise_de_masse', 'Prise de masse'],
  ['endurance', 'Endurance'],
  ['autre', 'Autre'],
];

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    prenom: '', nom: '', email: '', telephone: '', date_naissance: '',
    sexe: 'non_precise', objectif: 'remise_en_forme', password: '', confirm: '',
  });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      await signup(form);
      navigate('/dashboard');
    } catch (err) {
      setErrors(extractError(err, 'Inscription impossible.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 py-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-fade pointer-events-none" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="relative z-10 w-full max-w-[600px] card !p-11">
        <Link to="/" className="block text-center mb-2">
          <img src="/irongym-logo.png" alt="IronGym" className="h-14 mx-auto object-contain" />
        </Link>
        <p className="text-center text-text-muted text-sm mb-9">Créez votre compte et commencez votre transformation</p>

        {errors.length > 0 && (
          <div className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3.5 text-sm mb-6 space-y-1">
            {errors.map((e, i) => <div key={i}><i className="fa-solid fa-triangle-exclamation mr-1.5" />{e}</div>)}
          </div>
        )}

        <form onSubmit={submit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="field-label">Prénom</label><input required value={form.prenom} onChange={set('prenom')} className="field-input" placeholder="Votre prénom" /></div>
            <div><label className="field-label">Nom</label><input required value={form.nom} onChange={set('nom')} className="field-input" placeholder="Votre nom" /></div>
          </div>
          <div><label className="field-label">Adresse email</label><input type="email" required value={form.email} onChange={set('email')} className="field-input" placeholder="exemple@email.com" /></div>
          <div><label className="field-label">Téléphone</label><input value={form.telephone} onChange={set('telephone')} className="field-input" placeholder="+216 XX XXX XXX" /></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="field-label">Date de naissance</label><input type="date" value={form.date_naissance} onChange={set('date_naissance')} className="field-input" /></div>
            <div>
              <label className="field-label">Sexe</label>
              <select value={form.sexe} onChange={set('sexe')} className="field-input">
                {SEXE.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="field-label">Objectif fitness</label>
            <select value={form.objectif} onChange={set('objectif')} className="field-input">
              {OBJECTIF.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="field-label">Mot de passe</label><input type="password" required value={form.password} onChange={set('password')} className="field-input" placeholder="Min. 6 caractères" /></div>
            <div><label className="field-label">Confirmer</label><input type="password" required value={form.confirm} onChange={set('confirm')} className="field-input" placeholder="Répétez le mot de passe" /></div>
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center !py-3.5 disabled:opacity-60">
            {busy ? <i className="fa-solid fa-spinner animate-spin" /> : <i className="fa-solid fa-fire" />}
            Créer mon compte
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-text-muted">
          Déjà membre ? <Link to="/login" className="text-primary font-semibold hover:underline">Se connecter</Link>
        </div>
      </motion.div>
    </div>
  );
}
