import { Routes, Route } from 'react-router-dom';
import { RequireAuth, RequireAdmin, RequireOwnerAdmin, RedirectIfAuth } from './components/Guards.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Cours from './pages/Cours.jsx';
import CoursDetail from './pages/CoursDetail.jsx';
import CoursForm from './pages/CoursForm.jsx';
import Equipements from './pages/Equipements.jsx';
import EquipementForm from './pages/EquipementForm.jsx';
import Abonnements from './pages/Abonnements.jsx';
import Payment from './pages/Payment.jsx';
import Profil from './pages/Profil.jsx';
import Membres from './pages/Membres.jsx';
import MembreDetail from './pages/MembreDetail.jsx';
import MembreEdit from './pages/MembreEdit.jsx';
import Admin from './pages/Admin.jsx';
import Subadmins from './pages/Subadmins.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<RedirectIfAuth><Login /></RedirectIfAuth>} />
      <Route path="/signup" element={<RedirectIfAuth><Signup /></RedirectIfAuth>} />

      <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
      <Route path="/profil" element={<RequireAuth><Profil /></RequireAuth>} />

      <Route path="/cours" element={<RequireAuth><Cours /></RequireAuth>} />
      <Route path="/cours/nouveau" element={<RequireAdmin><CoursForm /></RequireAdmin>} />
      <Route path="/cours/:id" element={<RequireAuth><CoursDetail /></RequireAuth>} />
      <Route path="/cours/:id/modifier" element={<RequireAdmin><CoursForm /></RequireAdmin>} />

      <Route path="/equipements" element={<RequireAuth><Equipements /></RequireAuth>} />
      <Route path="/equipements/nouveau" element={<RequireAdmin><EquipementForm /></RequireAdmin>} />
      <Route path="/equipements/:id/modifier" element={<RequireAdmin><EquipementForm /></RequireAdmin>} />

      <Route path="/abonnements" element={<RequireAuth><Abonnements /></RequireAuth>} />
      <Route path="/paiement/:id" element={<RequireAuth><Payment /></RequireAuth>} />

      <Route path="/membres" element={<RequireAdmin><Membres /></RequireAdmin>} />
      <Route path="/membres/:id" element={<RequireAdmin><MembreDetail /></RequireAdmin>} />
      <Route path="/membres/:id/modifier" element={<RequireAdmin><MembreEdit /></RequireAdmin>} />

      <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
      <Route path="/subadmins" element={<RequireOwnerAdmin><Subadmins /></RequireOwnerAdmin>} />

      <Route path="*" element={<Landing />} />
    </Routes>
  );
}
