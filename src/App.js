import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import SignupProPage from './pages/SignupProPage';
import ContactPage from './pages/ContactPage';
import HelpPage from './pages/HelpPage';
import ProSpacePage, { PrivacyPage, TermsPage, ResourcesPage } from './pages/ProSpacePage';
import './App.css';

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="recherche" element={<SearchPage />} />
        <Route path="connexion" element={<LoginPage />} />
        <Route path="inscription" element={<SignupPage />} />
        <Route path="devenir-professionnel" element={<SignupProPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="aide" element={<HelpPage />} />
        <Route path="confidentialite" element={<PrivacyPage />} />
        <Route path="cgv" element={<TermsPage />} />
        <Route path="espace-pro" element={<ProSpacePage />} />
        <Route path="ressources" element={<ResourcesPage />} />
      </Route>
    </Routes>
  );
}

export default App;
