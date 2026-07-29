import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page, PageHeader } from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import RoleBadge from '../components/RoleBadge.jsx';
import { fmtDate } from '../utils/format.js';

export default function Admin() {
  const { isOwnerAdmin } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => { api.get('/dashboard/admin').then(({ data }) => setData(data)); }, []);
  if (!data) return <Layout><Page><div className="text-text-muted">Chargement…</div></Page></Layout>;

  const { stats, recentUsers, recentAbos } = data;

  return (
    <Layout>
      <Page>
        <PageHeader title="PAGE" highlight="ADMIN" subtitle="Vue rapide de la salle, des membres, des cours et des abonnements"
          action={
            <div className="flex gap-2.5 flex-wrap">
              {isOwnerAdmin && <Link to="/subadmins" className="btn btn-outline"><i className="fa-solid fa-user-shield" /> Sous-admins</Link>}
              <Link to="/membres" className="btn btn-primary"><i className="fa-solid fa-users-gear" /> Gérer les membres</Link>
            </div>
          } />

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-9">
          <StatCard icon="fa-users" color="#83ff2b" value={stats.membres} label="Membres" delay={0} />
          <StatCard icon="fa-user-shield" color="#3498db" value={stats.admins} label="Admin principal" delay={0.03} />
          <StatCard icon="fa-user-gear" color="#f39c12" value={stats.subadmins} label="Sous-admins" delay={0.06} />
          <StatCard icon="fa-calendar-days" color="#f39c12" value={stats.cours} label="Cours actifs" delay={0.09} />
          <StatCard icon="fa-id-card" color="#2ecc71" value={stats.abonnements} label="Abonnements actifs" delay={0.12} />
          <StatCard icon="fa-dumbbell" color="#9b59b6" value={stats.equipements} label="Équipements" delay={0.15} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-9">
          {[
            ['/cours/nouveau', 'fa-plus', 'Ajouter un cours', 'Programmer une nouvelle séance'],
            ['/equipements/nouveau', 'fa-screwdriver-wrench', 'Ajouter un équipement', "Compléter l'inventaire"],
            ['/abonnements', 'fa-id-card', 'Suivre les abonnements', "Voir l'historique global"],
          ].map(([to, icon, title, sub]) => (
            <Link key={to} to={to} className="card flex items-center gap-4 hover:border-primary transition-colors">
              <i className={`fa-solid ${icon} text-xl text-primary`} />
              <div><strong className="block">{title}</strong><p className="text-text-muted text-sm mt-0.5">{sub}</p></div>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-display text-xl tracking-wide mb-4">DERNIERS <span className="text-primary">UTILISATEURS</span></h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-text-muted uppercase text-xs"><th className="pb-3">Nom</th><th className="pb-3">Email</th><th className="pb-3">Rôle</th><th className="pb-3">Date</th></tr></thead>
                <tbody>
                  {recentUsers.map((u) => (
                    <tr key={u.id} className="border-t border-ink-border">
                      <td className="py-3"><Link to={`/membres/${u.id}`} className="font-semibold hover:text-primary">{u.prenom} {u.nom}</Link></td>
                      <td className="py-3 text-text-muted">{u.email}</td>
                      <td className="py-3"><RoleBadge role={u.role} /></td>
                      <td className="py-3 text-text-muted">{fmtDate(u.date_inscription)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3 className="font-display text-xl tracking-wide mb-4">DERNIERS <span className="text-primary">ABONNEMENTS</span></h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-text-muted uppercase text-xs"><th className="pb-3">Membre</th><th className="pb-3">Formule</th><th className="pb-3">Fin</th><th className="pb-3">Statut</th></tr></thead>
                <tbody>
                  {recentAbos.length === 0 && <tr><td colSpan={4} className="text-center text-text-muted py-6">Aucun abonnement.</td></tr>}
                  {recentAbos.map((a, i) => (
                    <tr key={i} className="border-t border-ink-border">
                      <td className="py-3">{a.prenom} {a.nom}</td>
                      <td className="py-3 font-semibold">{a.abo_nom}</td>
                      <td className="py-3 text-text-muted">{fmtDate(a.date_fin)}</td>
                      <td className="py-3"><span className={`badge ${a.statut === 'actif' ? 'badge-success' : a.statut === 'expire' ? 'badge-danger' : 'badge-warning'}`}>{a.statut}</span></td>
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
