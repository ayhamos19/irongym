import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page } from '../components/PageHeader.jsx';
import { CAT_COLORS, fmtDate } from '../utils/format.js';

export default function CoursDetail() {
  const { id } = useParams();
  const { user, isAdmin, showFlash } = useAuth();
  const navigate = useNavigate();
  const [c, setC] = useState(null);
  const [isInscrit, setIsInscrit] = useState(false);
  const [participants, setParticipants] = useState([]);

  const load = async () => {
    try {
      const { data } = await api.get(`/cours/${id}`);
      setC(data.cours);
      setIsInscrit(data.isInscrit);
      setParticipants(data.participants);
    } catch {
      showFlash('Cours introuvable.', 'error');
      navigate('/cours');
    }
  };
  useEffect(() => { load(); }, [id]); // eslint-disable-line

  if (!c) return <Layout><Page><div className="text-text-muted">Chargement…</div></Page></Layout>;

  const col = CAT_COLORS[c.categorie] || '#888';
  const complet = c.inscrits >= c.capacite_max;
  const pct = c.capacite_max > 0 ? Math.min(100, Math.round((c.inscrits / c.capacite_max) * 100)) : 0;

  const toggle = async () => {
    try {
      if (isInscrit) {
        if (!confirm('Se désinscrire ?')) return;
        await api.delete(`/cours/${id}/inscrire`);
        showFlash('Vous avez été désinscrit du cours.');
      } else {
        await api.post(`/cours/${id}/inscrire`);
        showFlash('Inscription confirmée ! À bientôt 💪');
      }
      load();
    } catch (err) { showFlash(extractError(err)[0], 'error'); }
  };

  const remove = async () => {
    if (!confirm('Supprimer ce cours définitivement ?')) return;
    await api.delete(`/cours/${id}`);
    showFlash('Cours supprimé.');
    navigate('/cours');
  };

  return (
    <Layout>
      <Page>
        <Link to="/cours" className="text-text-muted text-sm hover:text-text inline-block mb-5"><i className="fa-solid fa-arrow-left" /> Retour aux cours</Link>

        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-7 items-start">
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card !p-0 overflow-hidden">
              <div className="p-9" style={{ background: `linear-gradient(135deg, ${col}33, ${col}11)`, borderBottom: `1px solid ${col}33` }}>
                <span className="badge mb-4 inline-block" style={{ background: `${col}22`, color: col, border: `1px solid ${col}44` }}>{c.categorie}</span>
                <h1 className="font-display text-4xl tracking-wide">{c.titre}</h1>
                <p className="text-text-muted mt-2 leading-relaxed">{c.description}</p>
              </div>
              <div className="p-7 grid grid-cols-2 sm:grid-cols-4 gap-5">
                {[
                  ['fa-user-tie', 'Coach', c.coach],
                  ['fa-calendar', 'Date', fmtDate(c.date_heure)],
                  ['fa-clock', 'Heure', new Date(c.date_heure).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })],
                  ['fa-hourglass', 'Durée', `${c.duree_minutes} min`],
                ].map(([icon, label, val]) => (
                  <div key={label} className="text-center bg-ink-card2 rounded-xl p-4">
                    <div className="text-xl mb-2" style={{ color: col }}><i className={`fa-solid ${icon}`} /></div>
                    <div className="text-[0.7rem] text-text-muted uppercase tracking-wide mb-1">{label}</div>
                    <div className="font-semibold text-sm">{val}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            {isAdmin && participants.length > 0 && (
              <div className="card mt-5">
                <h3 className="font-display text-xl tracking-wide mb-4">PARTICIPANTS <span className="text-primary">({participants.length})</span></h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="text-left text-text-muted uppercase text-xs"><th className="pb-3">Membre</th><th className="pb-3">Email</th><th className="pb-3">Inscrit le</th></tr></thead>
                    <tbody>
                      {participants.map((p) => (
                        <tr key={p.id} className="border-t border-ink-border">
                          <td className="py-3">{p.prenom} {p.nom}</td>
                          <td className="py-3 text-text-muted">{p.email}</td>
                          <td className="py-3 text-text-muted">{fmtDate(p.date_inscription)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <div className="mb-5">
              <div className="flex justify-between text-sm text-text-muted mb-2"><span>Places disponibles</span><span>{c.inscrits}/{c.capacite_max}</span></div>
              <div className="bg-ink-card2 rounded-full h-2 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: pct >= 90 ? '#e74c3c' : pct >= 60 ? '#f39c12' : col }} />
              </div>
            </div>

            {!user ? (
              <>
                <div className="bg-primary/10 border border-primary/30 text-primary rounded-xl px-4 py-3 text-sm mb-4"><i className="fa-solid fa-eye" /> Vous consultez en mode visiteur.</div>
                <Link to="/signup" className="btn btn-primary w-full justify-center"><i className="fa-solid fa-user-plus" /> Créer un compte pour réserver</Link>
              </>
            ) : isInscrit ? (
              <>
                <div className="bg-success/10 border border-success/30 text-emerald-300 rounded-xl px-4 py-3 text-sm mb-4"><i className="fa-solid fa-circle-check" /> Vous êtes inscrit à ce cours !</div>
                <button onClick={toggle} className="btn btn-outline w-full justify-center"><i className="fa-solid fa-xmark" /> Se désinscrire</button>
              </>
            ) : complet ? (
              <div className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3 text-sm"><i className="fa-solid fa-ban" /> Ce cours est complet.</div>
            ) : (
              <button onClick={toggle} className="btn btn-primary w-full justify-center"><i className="fa-solid fa-calendar-plus" /> Réserver ma place</button>
            )}

            {isAdmin && (
              <>
                <hr className="border-ink-border my-5" />
                <div className="flex flex-col gap-2">
                  <Link to={`/cours/${id}/modifier`} className="btn btn-warning btn-sm justify-center"><i className="fa-solid fa-pen" /> Modifier</Link>
                  <button onClick={remove} className="btn btn-danger btn-sm justify-center"><i className="fa-solid fa-trash" /> Supprimer</button>
                </div>
              </>
            )}
          </div>
        </div>
      </Page>
    </Layout>
  );
}
