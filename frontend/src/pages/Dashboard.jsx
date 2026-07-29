import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page } from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import Avatar from '../components/Avatar.jsx';
import RoleBadge from '../components/RoleBadge.jsx';
import { CAT_COLORS, SEXE_LABELS, OBJECTIF_LABELS, fmtDateTime } from '../utils/format.js';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then(({ data }) => setData(data));
  }, []);

  const inscritIds = new Set(data?.mesInscriptionsIds || []);

  return (
    <Layout>
      <Page>
        <div className="flex justify-between items-center flex-wrap gap-4 mb-9">
          <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="page-title">
              BON<span>JOUR</span>, {user?.prenom?.toUpperCase()} <span className="not-italic">👋</span>
            </h1>
            <p className="text-text-muted mt-1.5">
              {isAdmin ? 'Vue administrateur — Tableau de bord général' : 'Votre espace personnel IronGym'}
            </p>
          </motion.div>
          {isAdmin ? (
            <Link to="/cours/nouveau" className="btn btn-primary"><i className="fa-solid fa-plus" /> Nouveau cours</Link>
          ) : (
            <Link to="/cours" className="btn btn-primary"><i className="fa-solid fa-calendar-plus" /> Voir les cours</Link>
          )}
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {isAdmin ? (
            <>
              <StatCard icon="fa-users" color="#83ff2b" value={data?.stats?.totalMembres ?? 0} label="Membres inscrits" delay={0} />
              <StatCard icon="fa-calendar-days" color="#3498db" value={data?.stats?.totalCours ?? 0} label="Cours actifs" delay={0.05} />
              <StatCard icon="fa-id-card" color="#2ecc71" value={data?.stats?.abosActifs ?? 0} label="Abonnements actifs" delay={0.1} />
              <StatCard icon="fa-gear" color="#f39c12" value={data?.stats?.totalEquip ?? 0} label="Équipements" delay={0.15} />
            </>
          ) : (
            <>
              <StatCard icon="fa-calendar-check" color="#83ff2b" value={data?.stats?.mesInscriptions ?? 0} label="Cours réservés" delay={0} />
              <StatCard icon="fa-id-card" color="#2ecc71" value={data?.stats?.monAbo ? '✓' : '✗'} label={data?.stats?.monAbo?.abo_nom || "Pas d'abonnement"} delay={0.05} />
              {data?.stats?.monAbo && (
                <StatCard icon="fa-clock" color="#3498db"
                  value={Math.max(0, Math.round((new Date(data.stats.monAbo.date_fin) - new Date()) / 86400000))}
                  label="Jours restants" delay={0.1} />
              )}
              <StatCard icon="fa-bullseye" color="#9b59b6" value={OBJECTIF_LABELS[user?.objectif] || '—'} label="Objectif" delay={0.15} />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-7 items-start">
          {/* Prochains cours */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-2xl tracking-wide">PROCHAINS <span className="text-primary">COURS</span></h2>
              <Link to="/cours" className="btn btn-outline btn-sm">Voir tout</Link>
            </div>
            <div className="flex flex-col gap-3.5">
              {(data?.prochainsCours || []).map((c, i) => {
                const col = CAT_COLORS[c.categorie] || '#888';
                const isInscrit = inscritIds.has(c.id);
                return (
                  <motion.div key={c.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="card flex items-center gap-5 !p-5">
                    <div className="w-1 h-14 rounded-full shrink-0" style={{ background: col }} />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold mb-1 truncate">{c.titre}</div>
                      <div className="text-text-muted text-sm flex gap-4 flex-wrap">
                        <span><i className="fa-solid fa-calendar" style={{ color: col }} /> {fmtDateTime(c.date_heure)}</span>
                        <span><i className="fa-solid fa-user-tie" style={{ color: col }} /> {c.coach}</span>
                        <span><i className="fa-solid fa-users" style={{ color: col }} /> {c.inscrits}/{c.capacite_max}</span>
                      </div>
                    </div>
                    {isInscrit ? (
                      <span className="badge badge-success shrink-0">Inscrit</span>
                    ) : (
                      <Link to={`/cours/${c.id}`} className="btn btn-primary btn-sm shrink-0">Réserver</Link>
                    )}
                  </motion.div>
                );
              })}
              {data && (data.prochainsCours || []).length === 0 && (
                <div className="card text-center !py-12 text-text-muted">
                  <i className="fa-solid fa-calendar-xmark text-3xl mb-3 opacity-40" />
                  <p>Aucun cours disponible pour le moment.</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="flex flex-col gap-5">
            <div className="card text-center">
              <div className="pb-5 border-b border-ink-border">
                <Avatar user={user} size={72} />
                <div className="font-semibold text-lg mt-3">{user?.prenom} {user?.nom}</div>
                <div className="text-text-muted text-sm mt-1">{user?.email}</div>
                <div className="text-text-muted text-xs mt-2 flex gap-3 justify-center flex-wrap">
                  <span><i className="fa-solid fa-cake-candles text-primary" /> {user?.date_naissance ? new Date(user.date_naissance).toLocaleDateString('fr-FR') : '—'}</span>
                  <span><i className="fa-solid fa-venus-mars text-primary" /> {SEXE_LABELS[user?.sexe] || 'Non précisé'}</span>
                </div>
                <div className="mt-3"><RoleBadge role={user?.role} /></div>
              </div>
              <div className="pt-4">
                <Link to="/profil" className="btn btn-outline w-full justify-center"><i className="fa-solid fa-pen-to-square" /> Modifier mon profil</Link>
              </div>
            </div>

            {isAdmin ? (
              <div className="card">
                <div className="font-semibold mb-4 text-sm uppercase tracking-wide text-text-muted">Actions rapides</div>
                <div className="flex flex-col gap-2">
                  <Link to="/cours/nouveau" className="btn btn-outline btn-sm justify-start"><i className="fa-solid fa-plus text-primary" /> Ajouter un cours</Link>
                  <Link to="/equipements/nouveau" className="btn btn-outline btn-sm justify-start"><i className="fa-solid fa-plus text-primary" /> Ajouter un équipement</Link>
                  <Link to="/membres" className="btn btn-outline btn-sm justify-start"><i className="fa-solid fa-users text-info" /> Gérer les membres</Link>
                  <Link to="/abonnements" className="btn btn-outline btn-sm justify-start"><i className="fa-solid fa-id-card text-success" /> Abonnements</Link>
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="font-semibold mb-4 text-sm uppercase tracking-wide text-text-muted">Mon Abonnement</div>
                {data?.stats?.monAbo ? (
                  <>
                    <div className="font-semibold text-lg mb-1.5">{data.stats.monAbo.abo_nom}</div>
                    <div className="text-text-muted text-sm mb-2">Expire le {new Date(data.stats.monAbo.date_fin).toLocaleDateString('fr-FR')}</div>
                    <span className="badge badge-success">Actif</span>
                  </>
                ) : (
                  <>
                    <p className="text-text-muted text-sm mb-4">Vous n'avez pas d'abonnement actif.</p>
                    <Link to="/abonnements" className="btn btn-primary btn-sm w-full justify-center"><i className="fa-solid fa-fire" /> Choisir un abonnement</Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </Page>
    </Layout>
  );
}
