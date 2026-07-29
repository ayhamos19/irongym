import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page, PageHeader } from '../components/PageHeader.jsx';
import { fmtDate } from '../utils/format.js';

const PLAN_ICONS = { 'Mensuel Basic': 'fa-bolt', 'Mensuel Premium': 'fa-fire', Trimestriel: 'fa-star', 'Annuel VIP': 'fa-crown' };
const PLAN_COLORS = { 'Mensuel Basic': '#3498db', 'Mensuel Premium': '#83ff2b', Trimestriel: '#9b59b6', 'Annuel VIP': '#f39c12' };

export default function Abonnements() {
  const { isAdmin } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => { api.get('/abonnements').then(({ data }) => setData(data)); }, []);

  if (!data) return <Layout><Page><div className="text-text-muted">Chargement…</div></Page></Layout>;

  const { abonnements, monAbonnement, historique } = data;
  const joursRestants = monAbonnement ? Math.max(0, Math.round((new Date(monAbonnement.date_fin) - new Date()) / 86400000)) : 0;

  return (
    <Layout>
      <Page>
        <PageHeader title="NOS" highlight="ABONNEMENTS" subtitle="Choisissez la formule qui correspond à vos objectifs" />

        {monAbonnement && !isAdmin && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="card mb-8 border-primary bg-gradient-to-br from-primary/[0.07] to-transparent">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <div className="text-xs text-text-muted uppercase tracking-wide mb-1.5"><i className="fa-solid fa-circle-check text-success" /> Abonnement actif</div>
                <h2 className="text-xl font-bold">{monAbonnement.abo_nom}</h2>
                <p className="text-text-muted text-sm mt-1">
                  Expire le <strong className="text-text">{fmtDate(monAbonnement.date_fin)}</strong> — <strong className={joursRestants < 7 ? 'text-danger' : 'text-text'}>{joursRestants} jour{joursRestants > 1 ? 's' : ''} restant{joursRestants > 1 ? 's' : ''}</strong>
                </p>
              </div>
              <div className="text-right">
                <div className="font-display text-5xl text-primary leading-none">{joursRestants}</div>
                <div className="text-xs text-text-muted">JOURS RESTANTS</div>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
          {abonnements.map((a, i) => {
            const icon = PLAN_ICONS[a.nom] || 'fa-dumbbell';
            const color = PLAN_COLORS[a.nom] || '#83ff2b';
            const isMine = monAbonnement && Number(monAbonnement.abonnement_id) === Number(a.id);
            return (
              <motion.div key={a.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                whileHover={{ y: -4, borderColor: color }}
                className="relative card text-center !p-8"
                style={isMine ? { borderColor: color, boxShadow: `0 0 30px ${color}22` } : {}}>
                {isMine && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-white text-xs font-bold px-3.5 py-1 rounded-full whitespace-nowrap" style={{ background: color }}>
                    Mon abonnement
                  </div>
                )}
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl mx-auto mb-4" style={{ background: `${color}22`, border: `1px solid ${color}44`, color }}>
                  <i className={`fa-solid ${icon}`} />
                </div>
                <div className="font-display text-2xl tracking-wide mb-3">{a.nom}</div>
                <div className="font-display leading-none mb-1" style={{ color }}>
                  <sup className="text-lg align-top mt-2 inline-block mr-1">DT</sup>{Number(a.prix).toFixed(2)}
                </div>
                <div className="text-text-muted text-xs mb-5">/ {a.duree_jours} jours</div>
                <p className="text-text-muted text-sm mb-6 leading-relaxed">{a.description}</p>
                {!isAdmin && (
                  isMine ? (
                    <button disabled className="btn btn-outline w-full justify-center opacity-60 cursor-not-allowed">Abonnement actuel</button>
                  ) : (
                    <Link to={`/paiement/${a.id}`} className="btn w-full justify-center text-black" style={{ background: color, boxShadow: `0 4px 16px ${color}44` }}>
                      <i className="fa-solid fa-credit-card" /> Payer cette formule
                    </Link>
                  )
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="card">
          <h3 className="font-display text-2xl tracking-wide mb-5">
            {isAdmin ? <>HISTORIQUE <span className="text-primary">GLOBAL</span></> : <>MON <span className="text-primary">HISTORIQUE</span></>}
          </h3>
          {historique.length === 0 ? (
            <p className="text-text-muted">Aucun historique disponible.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-text-muted uppercase text-xs">
                    {isAdmin && <th className="pb-3">Membre</th>}
                    <th className="pb-3">Formule</th><th className="pb-3">Début</th><th className="pb-3">Fin</th><th className="pb-3">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {historique.map((h, i) => (
                    <tr key={i} className="border-t border-ink-border">
                      {isAdmin && <td className="py-3">{h.prenom} {h.nom}</td>}
                      <td className="py-3 font-medium">{h.abo_nom}</td>
                      <td className="py-3 text-text-muted">{fmtDate(h.date_debut)}</td>
                      <td className="py-3 text-text-muted">{fmtDate(h.date_fin)}</td>
                      <td className="py-3">
                        <span className={`badge ${h.statut === 'actif' ? 'badge-success' : h.statut === 'expire' ? 'badge-danger' : 'badge-warning'}`}>
                          {h.statut === 'actif' ? 'Actif' : h.statut === 'expire' ? 'Expiré' : 'Suspendu'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Page>
    </Layout>
  );
}
