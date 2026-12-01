import React, { useState, useEffect, useMemo } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './App.css';
import Config, { CONFIG_PADRAO } from './Config';
import VisaoGeral from './VisaoGeral';
import TabelaHistorico from './TabelaHistorico';
import { obterDadosTratados } from './processarDados';
import { IDIOMAS } from './idiomas';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function App() {
  const [tela, setTela] = useState('visao-geral');
  const [config, setConfig] = useState(() => {
    const salvo = localStorage.getItem('operacao_segura_config');
    return salvo ? { ...CONFIG_PADRAO, ...JSON.parse(salvo) } : CONFIG_PADRAO;
  });

  const todosDados = useMemo(() => obterDadosTratados(), []);
  const [indiceAtual, setIndiceAtual] = useState(() => Math.max(1, todosDados.length - 20));

  useEffect(() => {
    const ms = Number(config.freqAtualizacao);
    if (!ms || ms <= 0) return;

    const timer = setInterval(() => {
      setIndiceAtual((prev) => (prev >= todosDados.length ? Math.max(1, todosDados.length - 20) : prev + 1));
    }, ms);

    return () => clearInterval(timer);
  }, [config.freqAtualizacao, todosDados.length]);

  const dadosVisiveis = useMemo(() => todosDados.slice(0, indiceAtual), [todosDados, indiceAtual]);
  const ultimo = dadosVisiveis.at(-1);

  const intertravado =
    config.travaObrigatoria &&
    (ultimo?.status_ciclo === 'Intertravado' || (ultimo && ultimo.pressao_interna_bar > config.pressaoCritica));

  const t = IDIOMAS[config.idioma] || IDIOMAS['pt-BR'];

  return (
    <div className="d-flex flex-column flex-lg-row min-vh-100">
      <aside className="sidebar text-white d-flex flex-column justify-content-between p-3 shadow" style={{ minWidth: '250px' }}>
        <div>
          <div className="border-bottom border-white-50 pb-3 mb-3">
            <a className="navbar-brand fw-bold text-white fs-4" href="#!">Operação Segura</a>
            <p className="text-white-50 small mb-0">{t.subtitulo}</p>
          </div>
          <nav className="nav nav-pills flex-column gap-1">
            <button
              type="button"
              className={'nav-link text-start ' + (tela === 'visao-geral' ? 'text-white active bg-primary' : 'text-white-50')}
              onClick={() => setTela('visao-geral')}
            >
              <i className="bi bi-speedometer2 me-2"></i>{t.visao}
            </button>
            <button
              type="button"
              className={'nav-link text-start ' + (tela === 'historico' ? 'text-white active bg-primary' : 'text-white-50')}
              onClick={() => setTela('historico')}
            >
              <i className="bi bi-clock-history me-2"></i>{t.hist}
            </button>
            <button
              type="button"
              className={'nav-link text-start ' + (tela === 'configuracoes' ? 'text-white active bg-primary' : 'text-white-50')}
              onClick={() => setTela('configuracoes')}
            >
              <i className="bi bi-gear me-2"></i>{t.conf}
            </button>
          </nav>
        </div>

        <div className="pt-3 border-top border-white-50 text-center text-lg-start">
          <span className={'badge w-100 py-2 ' + (intertravado ? 'bg-danger' : 'bg-success')}>
            {intertravado ? t.statusTravado : t.statusOk}
          </span>
          <p className="text-white-50 small mt-2 mb-0">SENAI CIMATEC 2026.2</p>
        </div>
      </aside>

      <div className="main-content flex-grow-1 d-flex flex-column">
        {tela === 'visao-geral' && (
          <VisaoGeral
            dados={dadosVisiveis}
            config={config}
            t={t}
            onAvancarCiclo={() => setIndiceAtual((prev) => (prev >= todosDados.length ? 1 : prev + 1))}
          />
        )}
        {tela === 'historico' && (
          <main className="container-fluid p-4">
            <div className="mb-4">
              <h2 className="h4 text-primary mb-1">{t.histTitulo}</h2>
              <p className="text-secondary small mb-0">{t.histSub}</p>
            </div>
            <TabelaHistorico dados={dadosVisiveis} />
          </main>
        )}
        {tela === 'configuracoes' && <Config config={config} setConfig={setConfig} />}
      </div>
    </div>
  );
}

export default App;
