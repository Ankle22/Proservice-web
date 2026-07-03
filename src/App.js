import { Routes, Route } from 'react-router-dom';
import { ToastProvider } from './contexts/ToastContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProTypePage from './pages/ProTypePage';
import KycOnboardingPage from './pages/KycOnboardingPage';
import AdminPage from './pages/AdminPage';
import ContractAssistancePage from './pages/ContractAssistancePage';
import ComplaintPage from './pages/ComplaintPage';
import AdminTeamPage from './pages/AdminTeamPage';
import ProfilePage from './pages/ProfilePage';
import ContactPage from './pages/ContactPage';
import HelpPage from './pages/HelpPage';
import ProSpacePage from './pages/ProSpacePage';
import ServiceRequestPage from './pages/ServiceRequestPage';
import RequestsPage from './pages/RequestsPage';
import RequestDetailPage from './pages/RequestDetailPage';
import MessagesPage from './pages/MessagesPage';
import ChatPage from './pages/ChatPage';
import GroupsPage from './pages/GroupsPage';
import GroupRequestPage from './pages/GroupRequestPage';
import SubscriptionPage from './pages/SubscriptionPage';
import { PrivacyPage, TermsPage, ResourcesPage } from './pages/LegalRoutes';
import './App.css';

function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="recherche" element={<SearchPage />} />
          <Route path="groupes" element={<GroupsPage />} />
          <Route path="groupe/reservation" element={<GroupRequestPage />} />
          <Route path="demande/nouvelle" element={<ServiceRequestPage />} />
          <Route path="demandes" element={<RequestsPage />} />
          <Route path="demandes/:id" element={<RequestDetailPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="messages/:id" element={<ChatPage />} />
          <Route path="connexion" element={<LoginPage />} />
          <Route path="inscription" element={<SignupPage />} />
          <Route path="devenir-professionnel" element={<ProTypePage />} />
          <Route path="inscription-pro/kyc" element={<KycOnboardingPage />} />
          <Route path="abonnement" element={<SubscriptionPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="admin/equipe" element={<AdminTeamPage />} />
          <Route path="reclamation" element={<ComplaintPage />} />
          <Route path="assistance-contrat" element={<ContractAssistancePage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="aide" element={<HelpPage />} />
          <Route path="confidentialite" element={<PrivacyPage />} />
          <Route path="cgv" element={<TermsPage />} />
          <Route path="espace-pro" element={<ProSpacePage />} />
          <Route path="profil" element={<ProfilePage />} />
          <Route path="ressources" element={<ResourcesPage />} />
        </Route>
      </Routes>
    </ToastProvider>
  );
}

export default App;
