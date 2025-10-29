import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register'
import NotFound from './pages/NotFound';
import DashboardLayout from './components/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Pacientes from './pages/Pacientes';
import Agenda from './pages/Agenda';
import Sessoes from './pages/Sessoes';
import ConfiguracoesLuva from './pages/ConfiguracoesLuva';
import Perfil from './pages/Perfil';

function App() {
  return (
   <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/pacientes" element={<Pacientes />} />
            <Route path="/agenda" element={<Agenda />} />
            <Route path="/sessoes" element={<Sessoes />} />
            <Route path="/configuracoes-luva" element={<ConfiguracoesLuva />} />
            <Route path="/perfil" element={<Perfil />} />
          </Route>

      <Route path='*' element={<NotFound/>}/>
   </Routes>
  );
}

export default App;
