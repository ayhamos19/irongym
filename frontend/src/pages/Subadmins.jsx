import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page, PageHeader } from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import { fmtDate } from '../utils/format.js';

export default function Subadmins() {
  const { showFlash } = useAuth();
  const [subs, setSubs] = useState([]);
  const [form, setForm] = useState({ prenom: '', nom: '', email: '', telephone: '', password: '' });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = async () => { const { data } = await api.get('/subadmins'); setSubs(data.subadmins); };
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      await api.post('/subadmins', form);
      showFlash('Sous-admin ajouté avec succès.');
      setForm({ prenom: '', nom: '', email: '', telephone: '', password: '' });
      load();
    } catch (err) {
      setErrors(extractError(err));
    } finally {
      setBusy(false);
    }
  };

  const demote = async (id) => {
    if (!confirm('Convertir ce sous-admin en membre ?')) return;
    await api.post(`/subadmins/${id}/demote`);
    showFlash('Sous-admin converti en membre.');
    load();
  };

  const remove = async (id) => {
    if (!confirm('Supprimer ce sous-admin ?')) return;
    await api.delete(`/subadmins/${id}`);
    showFlash('Sous-admin supprimé.');
    load();
  };

  return (
    <Layout>
      <Page>
        <PageHeader title="SOUS-" highlight="ADMINS" subtitle={`${subs.length} sous-admin${subs.length > 1 ? 's' : ''} avec accès de gestion`}
          action={<Link to="/admin" className="btn btn-outline"><i className="fa-solid fa-arrow-left" /> Retour admin</Link>} />

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(280px,420px)_1fr] gap-6 items-start">
          <div className="card">
            <h3 className="font-display text-xl tracking-wide mb-4">AJOUTER UN <span className="text-primary">SOUS-ADMIN</span></h3>
            {errors.length > 0 && (
              <div className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3 text-sm mb-5 space-y-1">
                {errors.map((e, i) => <div key={i}>{e}</div>)}
              </div>
            )}
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="field-label">Prénom *</label><input required value={form.prenom} onChange={set('prenom')} className="field-input" /></div>
                <div><label className="field-label">Nom *</label><input required value={form.nom} onChange={set('nom')} className="field-input" /></div>
              </div>
              <div><label className="field-label">Email *</label><input type="email" required value={form.email} onChange={set('email')} className="field-input" /></div>
              <div><label className="field-label">Téléphone</label><input value={form.telephone} onChange={set('telephone')} className="field-input" /></div>
              <div><label className="field-label">Mot de passe *</label><input type="password" required minLength={6} value={form.password} onChange={set('password')} className="field-input" /></div>
              <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center disabled:opacity-60"><i className="fa-solid fa-user-plus" /> Ajouter</button>
            </form>
          </div>

          <div className="card !p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-ink-card2 text-left text-text-muted uppercase text-xs">
                    <th className="px-4 py-3.5">Sous-admin</th><th className="px-4 py-3.5">Email</th><th className="px-4 py-3.5">Téléphone</th><th className="px-4 py-3.5">Ajouté le</th><th className="px-4 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subs.length === 0 && <tr><td colSpan={5} className="text-center py-10 text-text-muted">Aucun sous-admin pour le moment.</td></tr>}
                  {subs.map((s) => (
                    <tr key={s.id} className="border-t border-ink-border">
                      <td className="px-4 py-3.5"><div className="flex items-center gap-2.5"><Avatar user={s} size={32} /><strong>{s.prenom} {s.nom}</strong></div></td>
                      <td className="px-4 py-3.5 text-text-muted">{s.email}</td>
                      <td className="px-4 py-3.5 text-text-muted">{s.telephone || '-'}</td>
                      <td className="px-4 py-3.5 text-text-muted">{fmtDate(s.date_inscription)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex gap-1.5 flex-wrap">
                          <Link to={`/membres/${s.id}`} className="btn btn-outline btn-sm" title="Voir"><i className="fa-solid fa-eye" /></Link>
                          <Link to={`/membres/${s.id}/modifier`} className="btn btn-warning btn-sm" title="Modifier"><i className="fa-solid fa-pen" /></Link>
                          <button onClick={() => demote(s.id)} className="btn btn-outline btn-sm" title="Convertir en membre"><i className="fa-solid fa-user-minus" /></button>
                          <button onClick={() => remove(s.id)} className="btn btn-danger btn-sm" title="Supprimer"><i className="fa-solid fa-trash" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Page>
    </Layout>
  );
}
