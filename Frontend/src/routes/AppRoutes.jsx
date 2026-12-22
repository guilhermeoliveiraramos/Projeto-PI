import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { Home } from '../pages/Home';
import { Usuarios } from '../pages/Usuarios';
import { Login } from '../pages/Login';
import { Pneus } from '../pages/Pneus';
import { Ciclos } from '../pages/Ciclos';
import { Medicoes } from '../pages/Medicoes';
import { Arquivos } from '../pages/Arquivos';
import { Efeitos } from '../components/Efeitos';
import { Dashboard } from '../pages/Dashboard';
import Config from '../pages/Configuracoes';
import { Historico } from '../pages/Historico';
import { Maquinas } from '../pages/Maquinas';
import { Automacao } from '../components/Automacao';
// Componente que verifica se existe um usuário salvo no navegador
function RotaPrivada({ children }) {
  const usuarioLogado = localStorage.getItem('usuarioLogado');
  return usuarioLogado ? children : <Navigate to="/" replace />;
}

export function AppRoutes() {
  return (
    <HashRouter>
      {/* Fica aqui dentro para o useLocation() funcionar e detectar a tela de Login */}
      <Efeitos />

      <Routes>
        {/* Rota inicial e rota /login abrem a tela de Login */}
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />

        {/* Rotas internas protegidas (exigem login) */}
        <Route element={<RotaPrivada><MainLayout /></RotaPrivada>}>
        <Route path="/maquinas" element={<Maquinas />} />
          <Route path="/inicio" element={<Home />} />
          <Route path="/pneus" element={<Pneus />} />
          <Route path="/ciclos" element={<Ciclos />} />
          <Route path="/medicoes" element={<Medicoes />} />
          <Route path="/arquivos" element={<Arquivos />} />
          <Route path="/usuarios" element={<Usuarios />} />
          <Route path="/Automacao"element = {<Automacao/>}/>
          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route
  path="/configuracoes"
  element={<Config />}
/>
<Route path="/historico" element={<Historico />} />
        </Route>

        {/* Qualquer rota desconhecida volta para o Login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
