import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page } from '../components/PageHeader.jsx';
import { SEXE_LABELS, OBJECTIF_LABELS } from '../utils/format.js';

export default function MembreEdit() {
  const { id } = useParams();
  const { isOwnerAdmin, showFlash } = useAuth();
  const navigate = useNavigate();
  const [m, setM] = useState(null);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/membres/${id}`).then(({ data }) => {
      setM(data.membre);
      setForm({
        nom: data.membre.nom, prenom: data.membre.prenom, telephone: data.membre.telephone || '',
        date_naissance: data.membre.date_naissance ? data.membre.date_naissance.slice(0, 10) : '',
        sexe: data.membre.sexe || 'non_precise', objectif: data.membre.objectif || 'remise_en_forme',
        role: data.membre.role, password: '',
      });
    }).catch(() => { showFlash('Membre introuvable.', 'error'); navigate('/membres'); });
  }, [id]); // eslint-disable-line

  if (!form || !m) return <Layout><Page><div className="text-text-muted">Chargement…</div></Page></Layout>;

  const canManageRole = isOwnerAdmin && m.role !== 'admin';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      await api.put(`/membres/${id}`, form);
      showFlash('Membre modifié avec succès ! ✅');
      navigate('/membres');
    } catch (err) {
      setErrors(extractError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <Page>
        <Link to="/membres" className="text-text-muted text-sm hover:text-text inline-block mb-5"><i className="fa-solid fa-arrow-left" /> Retour aux membres</Link>
        <h1 className="page-title mb-7">MODIFIER LE <span>MEMBRE</span></h1>

        <div className="card max-w-2xl">
          {errors.length > 0 && (
            <div className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3.5 text-sm mb-6 space-y-1">
              {errors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}
          <form onSubmit={submit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="field-label">Prénom *</label><input required value={form.prenom} onChange={set('prenom')} className="field-input" /></div>
              <div><label className="field-label">Nom *</label><input required value={form.nom} onChange={set('nom')} className="field-input" /></div>
            </div>
            <div><label className="field-label">Email (non modifiable)</label><input value={m.email} disabled className="field-input opacity-50 cursor-not-allowed" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><label className="field-label">Téléphone</label><input value={form.telephone} onChange={set('telephone')} className="field-input" /></div>
              <div><label className="field-label">Date de naissance</label><input type="date" value={form.date_naissance} onChange={set('date_naissance')} className="field-input" /></div>
              <div>
                <label className="field-label">Rôle</label>
                {canManageRole ? (
                  <select value={form.role} onChange={set('role')} className="field-input">
                    <option value="membre">Membre</option>
                    <option value="subadmin">Sous-admin</option>
                  </select>
                ) : (
                  <input value={form.role} disabled className="field-input opacity-50 cursor-not-allowed" />
                )}
              </div>
            </div>
            <div>
              <label className="field-label">Sexe</label>
              <select value={form.sexe} onChange={set('sexe')} className="field-input">
                {Object.entries(SEXE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Objectif</label>
              <select value={form.objectif} onChange={set('objectif')} className="field-input">
                {Object.entries(OBJECTIF_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div><label className="field-label">Nouveau mot de passe (optionnel)</label><input type="password" value={form.password} onChange={set('password')} className="field-input" placeholder="Laisser vide pour ne pas modifier" /></div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-60"><i className="fa-solid fa-floppy-disk" /> Enregistrer</button>
              <Link to="/membres" className="btn btn-outline">Annuler</Link>
            </div>
          </form>
        </div>
      </Page>
    </Layout>
  );
}
