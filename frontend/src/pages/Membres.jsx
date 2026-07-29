import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page, PageHeader } from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import RoleBadge from '../components/RoleBadge.jsx';
import { SEXE_LABELS, OBJECTIF_LABELS, fmtDate } from '../utils/format.js';

export default function Membres() {
  const { user, isOwnerAdmin, showFlash } = useAuth();
  const [membres, setMembres] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [objectif, setObjectif] = useState('');

  const load = async () => {
    const { data } = await api.get('/membres', { params: { search, role, objectif } });
    setMembres(data.membres);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line

  const onFilter = (e) => { e.preventDefault(); load(); };
  const reset = () => { setSearch(''); setRole(''); setObjectif(''); setTimeout(load, 0); };

  const remove = async (m) => {
    if (!confirm('Supprimer ce membre définitivement ?')) return;
    try {
      await api.delete(`/membres/${m.id}`);
      showFlash('Membre supprimé.');
      load();
    } catch (err) { showFlash(extractError(err)[0], 'error'); }
  };

  return (
    <Layout>
      <Page>
        <PageHeader title="GESTION DES" highlight="MEMBRES" subtitle={`${membres.length} membre${membres.length > 1 ? 's' : ''} enregistré${membres.length > 1 ? 's' : ''}`} />

        <form onSubmit={onFilter} className="flex flex-wrap gap-3 mb-6">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Rechercher par nom, prénom, email..." className="field-input flex-[2] min-w-[240px]" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="field-input max-w-[160px]">
            <option value="">Tous les rôles</option>
            <option value="membre">Membres</option><option value="admin">Admins</option><option value="subadmin">Sous-admins</option>
          </select>
          <select value={objectif} onChange={(e) => setObjectif(e.target.value)} className="field-input max-w-[200px]">
            <option value="">Tous objectifs</option>
            {Object.entries(OBJECTIF_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <button type="submit" className="btn btn-outline"><i className="fa-solid fa-filter" /> Filtrer</button>
          {(search || role || objectif) && <button type="button" onClick={reset} className="btn btn-outline"><i className="fa-solid fa-xmark" /> Reset</button>}
        </form>

        <div className="card !p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-ink-card2 text-left text-text-muted uppercase text-xs">
                  {['Membre', 'Email', 'Téléphone', 'Naissance', 'Sexe', 'Objectif', 'Abonnement', 'Cours', 'Rôle', 'Inscrit le', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3.5 font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {membres.length === 0 && (
                  <tr><td colSpan={11} className="text-center py-10 text-text-muted">Aucun membre trouvé.</td></tr>
                )}
                {membres.map((m) => {
                  const canModify = isOwnerAdmin || !['admin', 'subadmin'].includes(m.role);
                  return (
                    <tr key={m.id} className="border-t border-ink-border hover:bg-ink-card2/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <Avatar user={m} size={32} />
                          <span className="font-semibold">{m.prenom} {m.nom}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-text-muted">{m.email}</td>
                      <td className="px-4 py-3.5 text-text-muted">{m.telephone || '—'}</td>
                      <td className="px-4 py-3.5 text-text-muted">{m.date_naissance ? fmtDate(m.date_naissance) : '—'}</td>
                      <td className="px-4 py-3.5 text-text-muted">{SEXE_LABELS[m.sexe] || 'Non précisé'}</td>
                      <td className="px-4 py-3.5">{OBJECTIF_LABELS[m.objectif] || '—'}</td>
                      <td className="px-4 py-3.5">{m.abo_statut === 'actif' ? <span className="badge badge-success">{m.abo_nom || 'Actif'}</span> : <span className="badge badge-danger">Aucun</span>}</td>
                      <td className="px-4 py-3.5 text-center"><span className="font-display text-lg text-primary">{m.nb_cours}</span></td>
                      <td className="px-4 py-3.5"><RoleBadge role={m.role} /></td>
                      <td className="px-4 py-3.5 text-text-muted">{fmtDate(m.date_inscription)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex gap-1.5">
                          <Link to={`/membres/${m.id}`} className="btn btn-outline btn-sm" title="Voir"><i className="fa-solid fa-eye" /></Link>
                          {canModify && <Link to={`/membres/${m.id}/modifier`} className="btn btn-warning btn-sm" title="Modifier"><i className="fa-solid fa-pen" /></Link>}
                          {canModify && m.id !== user.id && m.role !== 'admin' && (
                            <button onClick={() => remove(m)} className="btn btn-danger btn-sm" title="Supprimer"><i className="fa-solid fa-trash" /></button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Page>
    </Layout>
  );
}
