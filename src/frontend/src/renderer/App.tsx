import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { AccessibilityProvider } from './contexts/AccessibilityContext';
import { PrivateRoute } from './components/PrivateRoute';
import SkipLink from './components/SkipLink';
import Login from './pages/Login';
import Register from './pages/Register'
import NotFound from './pages/NotFound';
import DashboardLayout from './components/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Pacientes from './pages/Pacientes';
import NovoPaciente from './pages/NovoPaciente';
import PatientDetail from './pages/PatientDetail';
import Agenda from './pages/Agenda';
import Sessoes from './pages/Sessoes';
import ResumoSessao from './pages/ResumoSessao';
import ConfiguracoesLuva from './pages/ConfiguracoesLuva';
import Perfil from './pages/Perfil';
import ExerciseProgramming from './pages/Programacao';
import RehabilitationSession from './pages/RehabilitationSession';
import FingerHero from './pages/FingerHero';
import FingerHeroMenu from './pages/FingerHeroMenu';

function App() {
  return (
    <AccessibilityProvider>
      <AuthProvider>
        {/* Skip Link para acessibilidade (WCAG 2.1 - 2.4.1) */}
        <SkipLink />

        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/pacientes" element={<Pacientes />} />
            <Route path="/pacientes/novo" element={<NovoPaciente />} />
            <Route path="/pacientes/:id" element={<PatientDetail />} />
            <Route path="/pacientes/:id/programacao" element={<ExerciseProgramming/>}/>
            <Route path="/pacientes/:id/sessao" element={<RehabilitationSession/>}/>
            <Route path="/pacientes/:id/finger-hero-menu" element={<FingerHeroMenu />} />
            <Route path="/finger-hero-menu" element={<FingerHeroMenu />} />
            <Route path="/pacientes/:id/finger-hero" element={<FingerHero />} />
            <Route path="/finger-hero" element={<FingerHero />} />
            <Route path="/finger-hero/easy" element={<FingerHero difficulty="easy" />} />
            <Route path="/finger-hero/medium" element={<FingerHero difficulty="medium" />} />
            <Route path="/finger-hero/hard" element={<FingerHero difficulty="hard" />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/sessoes" element={<Sessoes />} />
            <Route path="/sessoes/:id" element={<ResumoSessao />} />
            <Route path="/configuracoes-luva" element={<ConfiguracoesLuva />} />
            <Route path="/perfil" element={<Perfil />} />
          </Route>

          <Route path='*' element={<NotFound/>}/>
        </Routes>
      </AuthProvider>
    </AccessibilityProvider>
  );
}

export default App;
