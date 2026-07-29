export const CAT_COLORS = {
  cardio: '#e74c3c', musculation: '#e67e22', yoga: '#9b59b6',
  zumba: '#f39c12', boxe: '#e91e63', natation: '#3498db', autre: '#95a5a6',
};
export const EQUIP_CAT_COLORS = { cardio: '#e74c3c', musculation: '#e67e22', stretching: '#9b59b6', autre: '#3498db' };
export const ETAT_COLORS = { bon: '#2ecc71', moyen: '#f39c12', mauvais: '#e74c3c' };
export const SEXE_LABELS = { homme: 'Homme', femme: 'Femme', autre: 'Autre', non_precise: 'Non précisé' };
export const OBJECTIF_LABELS = {
  remise_en_forme: 'Remise en forme', perte_de_poids: 'Perte de poids',
  prise_de_masse: 'Prise de masse', endurance: 'Endurance', autre: 'Autre',
};
export const COURS_CATEGORIES = ['cardio', 'musculation', 'yoga', 'zumba', 'boxe', 'natation', 'autre'];
export const EQUIP_CATEGORIES = ['cardio', 'musculation', 'stretching', 'autre'];

export function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR');
}
export function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
