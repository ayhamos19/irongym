import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page } from '../components/PageHeader.jsx';
import Avatar from '../components/Avatar.jsx';
import RoleBadge from '../components/RoleBadge.jsx';
import { SEXE_LABELS, OBJECTIF_LABELS, fmtDate } from '../utils/format.js';

export default function MembreDetail() {
  const { id } = useParams();
  const { user, isOwnerAdmin, showFlash } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  const load = async () => {
    try {
      const { data } = await api.get(`/membres/${id}`);
      setData(data);
    } catch {
      showFlash('Membre introuvable.', 'error');
      navigate('/membres');
    }
  };
  useEffect(() => { load(); }, [id]); // eslint-disable-line

  if (!data) return <Layout><Page><div className="text-text-muted">Chargement…</div></Page></Layout>;

  const { membre: m, cours, abonnements } = data;
  const canModify = isOwnerAdmin || !['admin', 'subadmin'].includes(m.role);

  const remove = async () => {
    if (!confirm('Supprimer ce membre ?')) return;
    try {
      await api.delete(`/membres/${id}`);
      showFlash('Membre supprimé.');
      navigate('/membres');
    } catch (err) { showFlash(extractError(err)[0], 'error'); }
  };

  return (
    <Layout>
      <Page>
        <Link to="/membres" className="text-text-muted text-sm hover:text-text inline-block mb-5"><i className="fa-solid fa-arrow-left" /> Retour aux membres</Link>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-7 items-start">
          <div className="flex flex-col gap-5">
            <div className="card text-center !py-9">
              <div className="mx-auto w-fit ring-4 ring-primary rounded-full"><Avatar user={m} size={88} /></div>
              <h2 className="text-xl font-bold mt-4">{m.prenom} {m.nom}</h2>
              <p className="text-text-muted text-sm mt-1">{m.email}</p>
              <div className="mt-2.5"><RoleBadge role={m.role} /></div>
              <hr className="border-ink-border my-5" />
              <div className="text-sm text-text-muted text-left space-y-2.5">
                <p><i className="fa-solid fa-phone text-primary w-5" /> {m.telephone || '—'}</p>
                <p><i className="fa-solid fa-cake-candles text-primary w-5" /> {m.date_naissance ? fmtDate(m.date_naissance) : '—'}</p>
                <p><i className="fa-solid fa-venus-mars text-primary w-5" /> {SEXE_LABELS[m.sexe] || 'Non précisé'}</p>
                <p><i className="fa-solid fa-bullseye text-primary w-5" /> {OBJECTIF_LABELS[m.objectif] || '—'}</p>
                <p><i className="fa-solid fa-calendar-plus text-primary w-5" /> Inscrit le {fmtDate(m.date_inscription)}</p>
              </div>
              <hr className="border-ink-border my-5" />
              <div className="flex gap-2 justify-center">
                {canModify && <Link to={`/membres/${id}/modifier`} className="btn btn-warning btn-sm"><i className="fa-solid fa-pen" /> Modifier</Link>}
                {canModify && m.id !== user.id && m.role !== 'admin' && (
                  <button onClick={remove} className="btn btn-danger btn-sm"><i className="fa-solid fa-trash" /></button>
                )}
              </div>
            </div>

            <div className="card">
              <div className="font-semibold text-xs uppercase tracking-wide text-text-muted mb-4">Statistiques</div>
              <div className="flex flex-col gap-3.5">
                <div className="flex justify-between items-center">
                  <span className="text-text-muted text-sm"><i className="fa-solid fa-calendar-check text-primary mr-2" /> Cours réservés</span>
                  <span className="font-display text-2xl text-primary">{cours.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-text-muted text-sm"><i className="fa-solid fa-id-card text-success mr-2" /> Abonnements</span>
                  <span className="font-display text-2xl text-success">{abonnements.length}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="card">
              <h3 className="font-display text-2xl tracking-wide mb-5">CO<span className="text-primary">URS</span></h3>
              {cours.length === 0 ? <p className="text-text-muted text-sm">Aucun cours réservé.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-text-muted uppercase text-xs"><th className="pb-3">Titre</th><th className="pb-3">Date</th><th className="pb-3">Coach</th></tr></thead>
                    <tbody>
                      {cours.map((c) => (
                        <tr key={c.id} className="border-t border-ink-border">
                          <td className="py-3 font-medium">{c.titre}</td>
                          <td className="py-3 text-text-muted">{fmtDate(c.date_heure)}</td>
                          <td className="py-3 text-text-muted">{c.coach}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="font-display text-2xl tracking-wide mb-5">ABONNEMEN<span className="text-primary">TS</span></h3>
              {abonnements.length === 0 ? <p className="text-text-muted text-sm">Aucun abonnement.</p> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-text-muted uppercase text-xs"><th className="pb-3">Formule</th><th className="pb-3">Début</th><th className="pb-3">Fin</th><th className="pb-3">Statut</th></tr></thead>
                    <tbody>
                      {abonnements.map((a, i) => (
                        <tr key={i} className="border-t border-ink-border">
                          <td className="py-3 font-medium">{a.abo_nom}</td>
                          <td className="py-3 text-text-muted">{fmtDate(a.date_debut)}</td>
                          <td className="py-3 text-text-muted">{fmtDate(a.date_fin)}</td>
                          <td className="py-3"><span className={`badge ${a.statut === 'actif' ? 'badge-success' : a.statut === 'expire' ? 'badge-danger' : 'badge-warning'}`}>{a.statut}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </Page>
    </Layout>
  );
}
