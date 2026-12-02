
import React, { useMemo, useState } from 'react';

export default function TabelaHistorico({ dados = [] }) {
  const [filtroStatus, setFiltroStatus] = useState('Todos');
  const [filtroModelo, setFiltroModelo] = useState('Todos');
  const [buscaId, setBuscaId] = useState('');
  const [paginaAtual, setPaginaAtual] = useState(1);

  const itensPorPagina = 15;

  const modelos = [...new Set(
    dados.map(c => c.pneu?.modeloPneu).filter(Boolean)
  )];

  const dadosFiltrados = useMemo(() => {
    return dados.filter(c => {
      const status = filtroStatus === 'Todos' ||
        c.statusCiclo === filtroStatus;

      const modelo = filtroModelo === 'Todos' ||
        c.pneu?.modeloPneu === filtroModelo;

      const busca = String(c.idCiclo || '')
        .includes(buscaId.trim());

      return status && modelo && busca;
    });
  }, [dados, filtroStatus, filtroModelo, buscaId]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(dadosFiltrados.length / itensPorPagina)
  );

  const registros = dadosFiltrados.slice(
    (paginaAtual - 1) * itensPorPagina,
    paginaAtual * itensPorPagina
  );

  const statusClasse = (status) => {
    const s = String(status || '').toLowerCase();

    if (s.includes('concluído') || s.includes('concluido') || s.includes('normal')) {
      return 'historico-status normal';
    }

    if (s.includes('alerta')) {
      return 'historico-status alerta';
    }

    if (s.includes('intertravado')) {
      return 'historico-status perigo';
    }

    return 'historico-status neutro';
  };

  return (
    <section className="historico-card">

      <div className="historico-toolbar">
        <div>
          <h3>Registros de produção</h3>
          <p>{dadosFiltrados.length} registros encontrados</p>
        </div>

        <div className="historico-filtros">
          <input
            type="text"
            placeholder="Buscar ID..."
            value={buscaId}
            onChange={e => {
              setBuscaId(e.target.value);
              setPaginaAtual(1);
            }}
          />

          <select
            value={filtroModelo}
            onChange={e => {
              setFiltroModelo(e.target.value);
              setPaginaAtual(1);
            }}
          >
            <option value="Todos">Todos os modelos</option>
            {modelos.map(modelo => (
              <option key={modelo} value={modelo}>{modelo}</option>
            ))}
          </select>

          <select
            value={filtroStatus}
            onChange={e => {
              setFiltroStatus(e.target.value);
              setPaginaAtual(1);
            }}
          >
            <option value="Todos">Todos os status</option>
            {[...new Set(dados.map(c => c.statusCiclo).filter(Boolean))]
              .map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
          </select>
        </div>
      </div>

      <div className="historico-table-wrapper">
        <table className="historico-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Data / Hora</th>
              <th>Pneu</th>
              <th>Turno</th>
              <th>Status</th>
              <th>Tempo</th>
              <th>Cura</th>
              <th>Eficiência</th>
            </tr>
          </thead>

          <tbody>
            {registros.length > 0 ? (
              registros.map(c => (
                <tr key={c.idCiclo}>
                  <td className="historico-id">#{c.idCiclo}</td>
                  <td>{c.dataHora || '-'}</td>
                  <td>{c.pneu?.modeloPneu || c.idPneu || '-'}</td>
                  <td>{c.turno || '-'}</td>
                  <td>
                    <span className={statusClasse(c.statusCiclo)}>
                      {c.statusCiclo || 'Indefinido'}
                    </span>
                  </td>
                  <td>{c.tempoCicloMin ?? '-'} min</td>
                  <td>{c.curaPct ?? '-'}%</td>
                  <td>{c.eficienciaPct ?? '-'}%</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="historico-vazio">
                  Nenhum registro encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="historico-paginacao">
        <span>
          Página {paginaAtual} de {totalPaginas}
        </span>

        <div>
          <button
            disabled={paginaAtual === 1}
            onClick={() => setPaginaAtual(1)}
          >
            «
          </button>

          <button
            disabled={paginaAtual === 1}
            onClick={() => setPaginaAtual(p => p - 1)}
          >
            Anterior
          </button>

          <button
            disabled={paginaAtual === totalPaginas}
            onClick={() => setPaginaAtual(p => p + 1)}
          >
            Próxima
          </button>

          <button
            disabled={paginaAtual === totalPaginas}
            onClick={() => setPaginaAtual(totalPaginas)}
          >
            »
          </button>
        </div>
      </div>

    </section>
  );
}
