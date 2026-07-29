import { useEffect, useState } from 'react';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page, PageHeader } from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import RoleBadge from '../components/RoleBadge.jsx';
import { SEXE_LABELS, OBJECTIF_LABELS, fmtDate } from '../utils/format.js';

export default function Profil() {
  const { user, setUser, showFlash } = useAuth();
  const [form, setForm] = useState(null);
  const [file, setFile] = useState(null);
  const [mesCours, setMesCours] = useState([]);
  const [mesAbos, setMesAbos] = useState([]);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await api.get('/profil');
    setForm({
      nom: data.user.nom, prenom: data.user.prenom, telephone: data.user.telephone || '',
      objectif: data.user.objectif || 'remise_en_forme', date_naissance: data.user.date_naissance ? data.user.date_naissance.slice(0, 10) : '',
      sexe: data.user.sexe || 'non_precise', password: '', confirm: '',
    });
    setMesCours(data.mesCours);
    setMesAbos(data.mesAbonnements);
  };
  useEffect(() => { load(); }, []);

  if (!form) return <Layout><Page><div className="text-text-muted">Chargement…</div></Page></Layout>;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('photo', file);
      const { data } = await api.put('/profil', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setUser(data.user);
      showFlash(data.message);
      setForm({ ...form, password: '', confirm: '' });
      load();
    } catch (err) {
      setErrors(extractError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <Page>
        <PageHeader title="MON" highlight="PROFIL" subtitle="Gérez vos informations personnelles et vos préférences" />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-7 items-start">
          <div className="flex flex-col gap-5">
            <div className="card text-center !py-9">
              <Avatar user={user} size={96} />
              <h2 className="text-xl font-bold mt-4">{user.prenom} {user.nom}</h2>
              <p className="text-text-muted text-sm mt-1">{user.email}</p>
              <div className="mt-3"><RoleBadge role={user.role} /></div>
              <hr className="border-ink-border my-5" />
              <div className="text-sm text-text-muted text-left space-y-2">
                <p><i className="fa-solid fa-phone text-primary w-5" /> {user.telephone || '—'}</p>
                <p><i className="fa-solid fa-cake-candles text-primary w-5" /> {user.date_naissance ? fmtDate(user.date_naissance) : '—'}</p>
                <p><i className="fa-solid fa-venus-mars text-primary w-5" /> {SEXE_LABELS[user.sexe] || 'Non précisé'}</p>
                <p><i className="fa-solid fa-bullseye text-primary w-5" /> {OBJECTIF_LABELS[user.objectif] || '—'}</p>
              </div>
              <hr className="border-ink-border my-5" />
              <p className="text-xs text-text-muted">Membre depuis le {fmtDate(user.date_inscription)}</p>
            </div>

            <div className="card">
              <div className="font-semibold mb-4 text-sm uppercase tracking-wide text-text-muted">Mes derniers cours</div>
              {mesCours.length ? mesCours.map((c) => (
                <div key={c.id} className="py-2.5 border-b border-ink-border text-sm last:border-0">
                  <div className="font-medium">{c.titre}</div>
                  <div className="text-text-muted mt-0.5">{fmtDate(c.date_heure)}</div>
                </div>
              )) : <p className="text-text-muted text-sm">Aucun cours réservé.</p>}
            </div>
          </div>

          <div>
            <div className="card">
              <h3 className="font-display text-2xl tracking-wide mb-6">MODIFIER MES <span className="text-primary">INFORMATIONS</span></h3>

              {errors.length > 0 && (
                <div className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3.5 text-sm mb-6 space-y-1">
                  {errors.map((e, i) => <div key={i}><i className="fa-solid fa-circle-exclamation mr-1.5" />{e}</div>)}
                </div>
              )}

              <form onSubmit={submit} className="space-y-5">
                <div>
                  <label className="field-label">Photo de profil</label>
                  <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="field-input !py-2.5" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="field-label">Prénom</label><input required value={form.prenom} onChange={set('prenom')} className="field-input" /></div>
                  <div><label className="field-label">Nom</label><input required value={form.nom} onChange={set('nom')} className="field-input" /></div>
                </div>
                <div><label className="field-label">Email (non modifiable)</label><input value={user.email} disabled className="field-input opacity-50 cursor-not-allowed" /></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="field-label">Téléphone</label><input value={form.telephone} onChange={set('telephone')} className="field-input" /></div>
                  <div><label className="field-label">Date de naissance</label><input type="date" value={form.date_naissance} onChange={set('date_naissance')} className="field-input" /></div>
                </div>
                <div>
                  <label className="field-label">Sexe</label>
                  <select value={form.sexe} onChange={set('sexe')} className="field-input">
                    {Object.entries(SEXE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="field-label">Objectif fitness</label>
                  <select value={form.objectif} onChange={set('objectif')} className="field-input">
                    {Object.entries(OBJECTIF_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <hr className="border-ink-border" />
                <h4 className="text-sm text-text-muted uppercase tracking-wide">Changer le mot de passe (optionnel)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="field-label">Nouveau mot de passe</label><input type="password" value={form.password} onChange={set('password')} className="field-input" placeholder="Laisser vide pour ne pas changer" /></div>
                  <div><label className="field-label">Confirmer</label><input type="password" value={form.confirm} onChange={set('confirm')} className="field-input" placeholder="Confirmer le nouveau mot de passe" /></div>
                </div>
                <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-60">
                  {busy ? <i className="fa-solid fa-spinner animate-spin" /> : <i className="fa-solid fa-floppy-disk" />} Enregistrer les modifications
                </button>
              </form>
            </div>

            {mesAbos.length > 0 && (
              <div className="card mt-5">
                <h3 className="font-display text-2xl tracking-wide mb-5">MES <span className="text-primary">ABONNEMENTS</span></h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-text-muted uppercase text-xs"><th className="pb-3">Formule</th><th className="pb-3">Début</th><th className="pb-3">Fin</th><th className="pb-3">Statut</th></tr></thead>
                    <tbody>
                      {mesAbos.map((a, i) => (
                        <tr key={i} className="border-t border-ink-border">
                          <td className="py-3 font-medium">{a.abo_nom}</td>
                          <td className="py-3">{fmtDate(a.date_debut)}</td>
                          <td className="py-3">{fmtDate(a.date_fin)}</td>
                          <td className="py-3"><span className={`badge ${a.statut === 'actif' ? 'badge-success' : a.statut === 'expire' ? 'badge-danger' : 'badge-warning'}`}>{a.statut}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </Page>
    </Layout>
  );
}
