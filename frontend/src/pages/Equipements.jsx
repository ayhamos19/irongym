import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, extractError, UPLOADS_BASE } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page, PageHeader } from '../components/PageHeader.jsx';
import { EQUIP_CAT_COLORS, ETAT_COLORS, EQUIP_CATEGORIES } from '../utils/format.js';

export default function Equipements() {
  const { user, isAdmin, showFlash } = useAuth();
  const [equips, setEquips] = useState([]);
  const [search, setSearch] = useState('');
  const [categorie, setCategorie] = useState('');
  const [etat, setEtat] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/equipements', { params: { search, categorie, etat } });
    setEquips(data.equipements);
    setLoading(false);
  };
  useEffect(() => { load(); }, []); // eslint-disable-line

  const onFilter = (e) => { e.preventDefault(); load(); };
  const reset = () => { setSearch(''); setCategorie(''); setEtat(''); setTimeout(load, 0); };

  const remove = async (id) => {
    if (!confirm('Supprimer cet équipement ?')) return;
    try {
      await api.delete(`/equipements/${id}`);
      showFlash('Équipement supprimé.');
      load();
    } catch (err) { showFlash(extractError(err)[0], 'error'); }
  };

  return (
    <Layout>
      <Page>
        <PageHeader title="NOS" highlight="ÉQUIPEMENTS" subtitle="Inventaire complet de nos machines et matériels"
          action={isAdmin && <Link to="/equipements/nouveau" className="btn btn-primary"><i className="fa-solid fa-plus" /> Ajouter un équipement</Link>} />

        {!user && (
          <div className="card mb-6 !py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-primary/30 bg-primary/[0.04]">
            <div className="text-sm text-text-muted">
              <i className="fa-solid fa-eye text-primary mr-2" />
              <strong className="text-text">Mode visiteur</strong> — vous pouvez consulter les équipements.
            </div>
            <Link to="/signup" className="btn btn-primary btn-sm"><i className="fa-solid fa-user-plus" /> Rejoindre IronGym</Link>
          </div>
        )}

        <form onSubmit={onFilter} className="flex flex-wrap gap-3 mb-6">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Rechercher..." className="field-input max-w-[260px]" />
          <select value={categorie} onChange={(e) => setCategorie(e.target.value)} className="field-input max-w-[180px]">
            <option value="">Toutes catégories</option>
            {EQUIP_CATEGORIES.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
          </select>
          <select value={etat} onChange={(e) => setEtat(e.target.value)} className="field-input max-w-[150px]">
            <option value="">Tous états</option>
            <option value="bon">Bon état</option>
            <option value="moyen">Moyen</option>
            <option value="mauvais">Mauvais</option>
          </select>
          <button type="submit" className="btn btn-outline"><i className="fa-solid fa-filter" /> Filtrer</button>
          {(search || categorie || etat) && <button type="button" onClick={reset} className="btn btn-outline"><i className="fa-solid fa-xmark" /></button>}
        </form>

        <p className="text-text-muted text-sm mb-6">{equips.length} équipement{equips.length > 1 ? 's' : ''}</p>

        {!loading && equips.length === 0 && (
          <div className="card text-center !py-16 text-text-muted">
            <i className="fa-solid fa-gear text-5xl mb-4 opacity-40" />
            <p>Aucun équipement trouvé.</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {equips.map((e, i) => {
            const col = EQUIP_CAT_COLORS[e.categorie] || '#888';
            const ecol = ETAT_COLORS[e.etat] || '#888';
            return (
              <motion.div key={e.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 6) * 0.05 }}
                whileHover={{ y: -3, borderColor: col }} className="card !p-0 overflow-hidden">
                {e.image ? (
                  <img src={`${UPLOADS_BASE}/uploads/${e.image}`} alt={e.nom} className="w-full h-40 object-cover" />
                ) : (
                  <div className="h-28 flex items-center justify-center text-5xl" style={{ background: `linear-gradient(135deg, ${col}22, ${col}11)`, color: `${col}44` }}>
                    <i className="fa-solid fa-dumbbell" />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2.5">
                    <span className="badge" style={{ background: `${col}22`, color: col, border: `1px solid ${col}44` }}>{e.categorie}</span>
                    <span className="badge" style={{ background: `${ecol}22`, color: ecol }}>{e.etat}</span>
                  </div>
                  <h3 className="font-bold mb-2">{e.nom}</h3>
                  {e.description && <p className="text-text-muted text-sm mb-3 leading-relaxed line-clamp-2">{e.description}</p>}
                  <div className="flex items-center gap-2 text-sm text-text-muted mb-4">
                    <i className="fa-solid fa-cubes" style={{ color: col }} /> Quantité : <strong className="text-text">{e.quantite}</strong>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-2">
                      <Link to={`/equipements/${e.id}/modifier`} className="btn btn-warning btn-sm"><i className="fa-solid fa-pen" /> Modifier</Link>
                      <button onClick={() => remove(e.id)} className="btn btn-danger btn-sm"><i className="fa-solid fa-trash" /></button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </Page>
    </Layout>
  );
}
