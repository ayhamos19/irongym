import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page, PageHeader } from '../components/PageHeader.jsx';
import { CAT_COLORS, COURS_CATEGORIES, fmtDateTime } from '../utils/format.js';

export default function Cours() {
  const { user, isAdmin, showFlash } = useAuth();
  const [cours, setCours] = useState([]);
  const [mine, setMine] = useState(new Set());
  const [search, setSearch] = useState('');
  const [categorie, setCategorie] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/cours', { params: { search, categorie } });
    setCours(data.cours);
    setMine(new Set(data.mesInscriptions));
    setLoading(false);
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const onFilter = (e) => { e.preventDefault(); load(); };
  const reset = () => { setSearch(''); setCategorie(''); setTimeout(load, 0); };

  const toggleInscription = async (c) => {
    try {
      if (mine.has(c.id)) {
        if (!confirm('Se désinscrire de ce cours ?')) return;
        await api.delete(`/cours/${c.id}/inscrire`);
        showFlash('Vous avez été désinscrit du cours.');
      } else {
        await api.post(`/cours/${c.id}/inscrire`);
        showFlash('Inscription confirmée ! À bientôt 💪');
      }
      load();
    } catch (err) {
      showFlash(extractError(err)[0], 'error');
    }
  };

  const remove = async (id) => {
    if (!confirm('Supprimer ce cours ?')) return;
    try {
      await api.delete(`/cours/${id}`);
      showFlash('Cours supprimé.');
      load();
    } catch (err) {
      showFlash(extractError(err)[0], 'error');
    }
  };

  return (
    <Layout>
      <Page>
        <PageHeader title="COURS" highlight="COLLECTIFS" subtitle="Réservez vos cours et entraînez-vous avec nos coachs"
          action={isAdmin && <Link to="/cours/nouveau" className="btn btn-primary"><i className="fa-solid fa-plus" /> Nouveau cours</Link>} />

        {!user && (
          <div className="card mb-6 !py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-primary/30 bg-primary/[0.04]">
            <div className="text-sm text-text-muted">
              <i className="fa-solid fa-eye text-primary mr-2" />
              <strong className="text-text">Mode visiteur</strong> — vous pouvez consulter les cours, sans réserver.
            </div>
            <Link to="/login" className="btn btn-outline btn-sm"><i className="fa-solid fa-right-to-bracket" /> Se connecter</Link>
          </div>
        )}

        <form onSubmit={onFilter} className="flex flex-wrap gap-3 mb-6">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Rechercher un cours..." className="field-input max-w-xs" />
          <select value={categorie} onChange={(e) => setCategorie(e.target.value)} className="field-input max-w-[200px]">
            <option value="">Toutes catégories</option>
            {COURS_CATEGORIES.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
          </select>
          <button type="submit" className="btn btn-outline"><i className="fa-solid fa-filter" /> Filtrer</button>
          {(search || categorie) && <button type="button" onClick={reset} className="btn btn-outline"><i className="fa-solid fa-xmark" /> Réinitialiser</button>}
        </form>

        <p className="text-text-muted text-sm mb-6">{cours.length} cours disponible{cours.length > 1 ? 's' : ''}</p>

        {!loading && cours.length === 0 && (
          <div className="card text-center !py-16 text-text-muted">
            <i className="fa-solid fa-calendar-xmark text-5xl mb-4 opacity-40" />
            <h3 className="font-medium text-lg">Aucun cours trouvé</h3>
            <p className="mt-2">Essayez de modifier vos filtres de recherche.</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cours.map((c, i) => {
            const col = CAT_COLORS[c.categorie] || '#888';
            const isInscrit = mine.has(c.id);
            const complet = c.inscrits >= c.capacite_max;
            const pct = c.capacite_max > 0 ? Math.min(100, Math.round((c.inscrits / c.capacite_max) * 100)) : 0;
            return (
              <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 6) * 0.05 }}
                whileHover={{ y: -4, borderColor: col }} className="card !p-0 overflow-hidden">
                <div className="p-5 border-b" style={{ background: `linear-gradient(135deg, ${col}22, ${col}11)`, borderColor: `${col}33` }}>
                  <div className="flex justify-between items-start mb-2">
                    <span className="badge" style={{ background: `${col}22`, color: col, border: `1px solid ${col}44` }}>{c.categorie[0].toUpperCase() + c.categorie.slice(1)}</span>
                    {isInscrit && <span className="badge badge-success"><i className="fa-solid fa-check" /> Inscrit</span>}
                    {!isInscrit && complet && <span className="badge badge-danger">Complet</span>}
                  </div>
                  <h3 className="font-bold text-lg">{c.titre}</h3>
                </div>
                <div className="p-5">
                  <p className="text-text-muted text-sm mb-4 leading-relaxed line-clamp-2">{c.description}</p>
                  <div className="flex flex-col gap-2 mb-4.5 text-sm text-text-muted">
                    <div className="flex items-center gap-2.5"><i className="fa-solid fa-calendar w-4" style={{ color: col }} /> {fmtDateTime(c.date_heure)}</div>
                    <div className="flex items-center gap-2.5"><i className="fa-solid fa-user-tie w-4" style={{ color: col }} /> {c.coach}</div>
                    <div className="flex items-center gap-2.5"><i className="fa-solid fa-clock w-4" style={{ color: col }} /> {c.duree_minutes} minutes</div>
                  </div>
                  <div className="mb-4.5">
                    <div className="flex justify-between text-xs text-text-muted mb-1.5">
                      <span><i className="fa-solid fa-users" /> Places</span><span>{c.inscrits} / {c.capacite_max}</span>
                    </div>
                    <div className="bg-ink-card2 rounded-full h-1.5 overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: pct >= 90 ? '#e74c3c' : pct >= 60 ? '#f39c12' : col }} />
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {!user ? (
                      <Link to="/signup" className="btn btn-primary btn-sm"><i className="fa-solid fa-user-plus" /> Créer un compte pour réserver</Link>
                    ) : isInscrit ? (
                      <button onClick={() => toggleInscription(c)} className="btn btn-outline btn-sm"><i className="fa-solid fa-xmark" /> Se désinscrire</button>
                    ) : complet ? (
                      <button disabled className="btn btn-outline btn-sm opacity-50 cursor-not-allowed"><i className="fa-solid fa-ban" /> Complet</button>
                    ) : (
                      <button onClick={() => toggleInscription(c)} className="btn btn-primary btn-sm"><i className="fa-solid fa-calendar-plus" /> Réserver</button>
                    )}
                    <Link to={`/cours/${c.id}`} className="btn btn-outline btn-sm"><i className="fa-solid fa-eye" /> Détail</Link>
                    {isAdmin && (
                      <>
                        <Link to={`/cours/${c.id}/modifier`} className="btn btn-warning btn-sm"><i className="fa-solid fa-pen" /></Link>
                        <button onClick={() => remove(c.id)} className="btn btn-danger btn-sm"><i className="fa-solid fa-trash" /></button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Page>
    </Layout>
  );
}
