import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, extractError, UPLOADS_BASE } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import { Page } from '../components/PageHeader.jsx';
import { EQUIP_CATEGORIES } from '../utils/format.js';

export default function EquipementForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { showFlash } = useAuth();
  const [form, setForm] = useState({ nom: '', description: '', categorie: 'autre', quantite: 1, etat: 'bon', date_achat: '' });
  const [currentImage, setCurrentImage] = useState(null);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get('/equipements').then(({ data }) => {
        const e = data.equipements.find((x) => String(x.id) === id);
        if (e) {
          setForm({ nom: e.nom, description: e.description || '', categorie: e.categorie, quantite: e.quantite, etat: e.etat, date_achat: e.date_achat ? e.date_achat.slice(0, 10) : '' });
          setCurrentImage(e.image);
        }
      });
    }
  }, [id, isEdit]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('image', file);

      if (isEdit) {
        await api.put(`/equipements/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        showFlash('Équipement modifié avec succès ! ✅');
      } else {
        await api.post('/equipements', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        showFlash('Équipement ajouté avec succès ! ✅');
      }
      navigate('/equipements');
    } catch (err) {
      setErrors(extractError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <Page>
        <Link to="/equipements" className="text-text-muted text-sm hover:text-text inline-block mb-5"><i className="fa-solid fa-arrow-left" /> Retour aux équipements</Link>
        <h1 className="page-title mb-7">{isEdit ? <>MODIFIER L'<span>ÉQUIPEMENT</span></> : <>AJOUTER UN <span>ÉQUIPEMENT</span></>}</h1>

        <div className="card max-w-2xl">
          {errors.length > 0 && (
            <div className="bg-danger/10 border border-danger/30 text-red-300 rounded-xl px-4 py-3.5 text-sm mb-6 space-y-1">
              {errors.map((e, i) => <div key={i}>{e}</div>)}
            </div>
          )}
          <form onSubmit={submit} className="space-y-5">
            <div><label className="field-label">Nom de l'équipement *</label><input required value={form.nom} onChange={set('nom')} className="field-input" placeholder="Ex: Tapis de course" /></div>
            <div><label className="field-label">Description</label><textarea value={form.description} onChange={set('description')} className="field-input" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="field-label">Catégorie</label>
                <select value={form.categorie} onChange={set('categorie')} className="field-input">
                  {EQUIP_CATEGORIES.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">État</label>
                <select value={form.etat} onChange={set('etat')} className="field-input">
                  <option value="bon">Bon état</option>
                  <option value="moyen">Moyen</option>
                  <option value="mauvais">Mauvais état</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="field-label">Quantité</label><input type="number" min="1" value={form.quantite} onChange={set('quantite')} className="field-input" /></div>
              <div><label className="field-label">Date d'achat</label><input type="date" value={form.date_achat} onChange={set('date_achat')} className="field-input" /></div>
            </div>
            <div>
              <label className="field-label">Photo {isEdit ? '(optionnel)' : ''}</label>
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} className="field-input !py-2.5" />
              {currentImage && !file && (
                <div className="flex items-center gap-3 mt-3">
                  <img src={`${UPLOADS_BASE}/uploads/${currentImage}`} alt="" className="h-14 rounded-lg object-cover" />
                  <span className="text-xs text-text-muted">Photo actuelle</span>
                </div>
              )}
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-60">
                <i className={`fa-solid ${isEdit ? 'fa-floppy-disk' : 'fa-plus'}`} /> {isEdit ? 'Enregistrer' : "Ajouter l'équipement"}
              </button>
              <Link to="/equipements" className="btn btn-outline">Annuler</Link>
            </div>
          </form>
        </div>
      </Page>
    </Layout>
  );
}
