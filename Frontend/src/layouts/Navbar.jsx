
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Settings } from 'lucide-react';

export function Navbar() {
  const [menuAberto, setMenuAberto] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const usuarioLogado = JSON.parse(
    localStorage.getItem('usuarioLogado') || 'null'
  );

  function handleLogout() {
    localStorage.removeItem('usuarioLogado');
    navigate('/');
  }

  const links = [
    { path: '/inicio', label: 'Início' },
    { path: '/pneus', label: 'Pneus' },
    { path: '/ciclos', label: 'Ciclos' },
    { path: '/medicoes', label: 'Medições' },
    { path: '/arquivos', label: 'Arquivos' },
    { path: '/usuarios', label: 'Usuários' },
    { path: '/dashboard', label: 'Dashboards' },
  ];

  return (
    <nav className="futuristic-navbar">
      <div className="navbar-container">

        <div className="navbar-brand">
          <span className="laser-dot"></span>
          <Link to="/inicio">PROJETO // PI</Link>
        </div>

        <button
          className="navbar-toggle"
          onClick={() => setMenuAberto(!menuAberto)}
          aria-label="Abrir menu"
        >
          {menuAberto ? '✕' : '☰'}
        </button>

        <div className={`navbar-links ${menuAberto ? 'ativo' : ''}`}>

          {links.map((item) => {
            const ativo = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMenuAberto(false)}
                className={`nav-item ${ativo ? 'nav-item-ativo' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="navbar-user">

            {usuarioLogado && (
              <>
                <span className="user-badge">
                  {usuarioLogado.nomeUsuario} •{' '}
                  <strong>{usuarioLogado.cargo}</strong>
                </span>

                {/* BOTÃO FIXO DE CONFIGURAÇÕES */}
                <Link
                  to="/configuracoes"
                  onClick={() => setMenuAberto(false)}
                  className={`btn-config ${
                    location.pathname === '/configuracoes'
                      ? 'btn-config-ativo'
                      : ''
                  }`}
                  title="Configurações"
                  aria-label="Configurações"
                >
                  <Settings size={21} />
                </Link>
              </>
            )}

            <button
              onClick={handleLogout}
              className="btn-logout"
            >
              Sair
            </button>

          </div>
        </div>
      </div>

      <div className="navbar-laser-border"></div>
    </nav>
  );
}
