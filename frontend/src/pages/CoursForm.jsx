import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page } from '../components/PageHeader.jsx';
import { COURS_CATEGORIES } from '../utils/format.js';

function toLocalInput(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function CoursForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { showFlash } = useAuth();
  const [form, setForm] = useState({
    titre: '', description: '', coach: '', categorie: 'autre',
    capacite_max: 20, duree_minutes: 60, date_heure: '', actif: true,
  });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/cours/${id}`).then(({ data }) => {
        setForm({ ...data.cours, date_heure: toLocalInput(data.cours.date_heure), actif: !!data.cours.actif });
      });
    }
  }, [id, isEdit]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      if (isEdit) {
        await api.put(`/cours/${id}`, form);
        showFlash('Cours modifié avec succès ! ✅');
      } else {
        await api.post('/cours', form);
        showFlash('Cours ajouté avec succès ! 🎉');
      }
      navigate('/cours');
    } catch (err) {
      setErrors(extractError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <Page>
        <Link to="/cours" className="text-text-muted text-sm hover:text-text inline-block mb-5"><i className="fa-solid fa-arrow-left" /> Retour aux cours</Link>
        <h1 className="page-title mb-7">{isEdit ? <>MODIFIER LE <span>COURS</span></> : <>AJOUTER UN <span>COURS</span></>}</h1>

        <div className="card max-w-2xl">
          {errors.length > 0 && (
            <div className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3.5 text-sm mb-6 space-y-1">
              {errors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}
          <form onSubmit={submit} className="space-y-5">
            <div><label className="field-label">Titre</label><input required value={form.titre} onChange={set('titre')} className="field-input" placeholder="Ex: Cardio Intense" /></div>
            <div><label className="field-label">Description</label><textarea value={form.description} onChange={set('description')} className="field-input" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="field-label">Coach</label><input required value={form.coach} onChange={set('coach')} className="field-input" /></div>
              <div>
                <label className="field-label">Catégorie</label>
                <select value={form.categorie} onChange={set('categorie')} className="field-input">
                  {COURS_CATEGORIES.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="field-label">Date & Heure</label><input type="datetime-local" required value={form.date_heure} onChange={set('date_heure')} className="field-input" /></div>
              <div><label className="field-label">Durée (minutes)</label><input type="number" min="15" max="180" value={form.duree_minutes} onChange={set('duree_minutes')} className="field-input" /></div>
            </div>
            <div><label className="field-label">Capacité maximale</label><input type="number" min="1" max="100" value={form.capacite_max} onChange={set('capacite_max')} className="field-input" /></div>
            {isEdit && (
              <label className="flex items-center gap-3 text-sm cursor-pointer">
                <input type="checkbox" checked={form.actif} onChange={set('actif')} className="w-4 h-4 accent-primary" /> Cours actif
              </label>
            )}
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-60">
                <i className={`fa-solid ${isEdit ? 'fa-floppy-disk' : 'fa-plus'}`} /> {isEdit ? 'Enregistrer' : 'Ajouter le cours'}
              </button>
              <Link to="/cours" className="btn btn-outline">Annuler</Link>
            </div>
          </form>
        </div>
      </Page>
    </Layout>
  );
}
