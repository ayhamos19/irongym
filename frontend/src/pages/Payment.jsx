import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, extractError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page } from '../components/PageHeader.jsx';

export default function Payment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, showFlash } = useAuth();
  const [abo, setAbo] = useState(null);
  const [form, setForm] = useState({ card_name: `${user?.prenom || ''} ${user?.nom || ''}`.trim(), card_number: '', expiry: '', cvv: '' });
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/abonnements/${id}`).then(({ data }) => setAbo(data.abonnement)).catch(() => {
      showFlash('Cette formule est introuvable ou inactive.', 'error');
      navigate('/abonnements');
    });
  }, [id]); // eslint-disable-line

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      const { data } = await api.post(`/abonnements/${id}/payer`, form);
      showFlash(data.message);
      navigate('/abonnements');
    } catch (err) {
      setErrors(extractError(err));
    } finally {
      setBusy(false);
    }
  };

  if (!abo) return <Layout><Page><div className="text-text-muted">Chargement…</div></Page></Layout>;

  return (
    <Layout>
      <Page>
        <h1 className="page-title mb-2">FINALISER <span>LE PAIEMENT</span></h1>
        <p className="text-text-muted mb-7">Réglez votre abonnement pour activer votre accès immédiatement.</p>

        {errors.length > 0 && (
          <div className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3.5 text-sm mb-6 space-y-1">
            {errors.map((e, i) => <div key={i}><i className="fa-solid fa-circle-exclamation mr-1.5" />{e}</div>)}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
          <div className="card">
            <h2 className="font-display text-2xl tracking-wide mb-6">INFORMATIONS DE PAIEMENT</h2>
            <form onSubmit={submit} className="space-y-5" autoComplete="off">
              <div><label className="field-label">Nom sur la carte</label><input value={form.card_name} onChange={set('card_name')} className="field-input" placeholder="Nom complet" /></div>
              <div><label className="field-label">Numéro de carte</label><input value={form.card_number} onChange={set('card_number')} inputMode="numeric" maxLength={23} className="field-input" placeholder="4242 4242 4242 4242" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="field-label">Expiration</label><input value={form.expiry} onChange={set('expiry')} maxLength={5} className="field-input" placeholder="MM/AA" /></div>
                <div><label className="field-label">CVV</label><input type="password" value={form.cvv} onChange={set('cvv')} inputMode="numeric" maxLength={4} className="field-input" placeholder="123" /></div>
              </div>
              <div className="flex gap-3 flex-wrap pt-2">
                <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-60">
                  {busy ? <i className="fa-solid fa-spinner animate-spin" /> : <i className="fa-solid fa-lock" />} Payer {Number(abo.prix).toFixed(2)} DT
                </button>
                <Link to="/abonnements" className="btn btn-outline"><i className="fa-solid fa-arrow-left" /> Retour</Link>
              </div>
            </form>
          </div>

          <motion.aside initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="card border-primary">
            <div className="text-xs text-text-muted uppercase tracking-wide mb-2">Résumé</div>
            <h2 className="font-display text-3xl tracking-wide leading-none">{abo.nom}</h2>
            <p className="text-text-muted text-sm mt-3 mb-6">{abo.description}</p>
            <div className="flex justify-between border-t border-ink-border pt-4">
              <span className="text-text-muted">Durée</span><strong>{abo.duree_jours} jours</strong>
            </div>
            <div className="flex justify-between mt-3">
              <span className="text-text-muted">Total</span><strong className="text-primary text-xl">{Number(abo.prix).toFixed(2)} DT</strong>
            </div>
          </motion.aside>
        </div>
      </Page>
    </Layout>
  );
}
