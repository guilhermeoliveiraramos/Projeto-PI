import React, { useState, useMemo } from 'react';

export default function TabelaHistorico({ dados }) {
  const [filtroStatus, setFiltroStatus] = useState('Todos');
  const [filtroModelo, setFiltroModelo] = useState('Todos');
  const [buscaId, setBuscaId] = useState('');
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 15;

  const dadosFiltrados = useMemo(() => {
    return dados
      .filter((item) => {
        const passaStatus = filtroStatus === 'Todos' || item.status_ciclo === filtroStatus;
        const passaModelo = filtroModelo === 'Todos' || item.modelo_pneu === filtroModelo;
        const passaBusca = buscaId === '' || String(item.id_registro).includes(buscaId.trim());
        return passaStatus && passaModelo && passaBusca;
      })
      .reverse();
  }, [dados, filtroStatus, filtroModelo, buscaId]);

  const totalPaginas = Math.max(1, Math.ceil(dadosFiltrados.length / itensPorPagina));
  const registrosPaginados = dadosFiltrados.slice(
    (paginaAtual - 1) * itensPorPagina,
    paginaAtual * itensPorPagina
  );

  return (
    <div className="card shadow-sm">
      <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-2 py-2">
        <h3 className="card-title h6 fw-bold mb-0 text-primary">
          <i className="bi bi-clock-history me-2"></i>
          Histórico de Ciclos ({dadosFiltrados.length} encontrados)
        </h3>

        <div className="d-flex flex-wrap gap-2">
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ width: '130px' }}
            placeholder="Buscar ID..."
            value={buscaId}
            onChange={(e) => {
              setBuscaId(e.target.value);
              setPaginaAtual(1);
            }}
          />

          <select
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={filtroModelo}
            onChange={(e) => {
              setFiltroModelo(e.target.value);
              setPaginaAtual(1);
            }}
          >
            <option value="Todos">Todos Modelos</option>
            <option value="Pneu_Passeio">Passeio</option>
            <option value="Pneu_SUV">SUV</option>
            <option value="Pneu_Utilitario">Utilitário</option>
            <option value="Pneu_Carga">Carga</option>
          </select>

          <select
            className="form-select form-select-sm"
            style={{ width: 'auto' }}
            value={filtroStatus}
            onChange={(e) => {
              setFiltroStatus(e.target.value);
              setPaginaAtual(1);
            }}
          >
            <option value="Todos">Todos Status</option>
            <option value="Normal">Normal</option>
            <option value="Alerta">Alerta</option>
            <option value="Intertravado">Intertravado</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table table-hover table-sm align-middle mb-0 small">
          <thead className="table-light">
            <tr>
              <th>ID</th>
              <th>Data / Hora</th>
              <th>Modelo</th>
              <th>Turno</th>
              <th>Status</th>
              <th>Temp. (°C)</th>
              <th>Pressão (bar)</th>
              <th>Ciclo (min)</th>
              <th>Vibração</th>
              <th>Energia (kWh)</th>
              <th>Cura</th>
              <th>Eficiência</th>
            </tr>
          </thead>
          <tbody>
            {registrosPaginados.map((row) => (
              <tr
                key={row.id_registro}
                className={
                  row.status_ciclo === 'Intertravado'
                    ? 'table-danger'
                    : row.status_ciclo === 'Alerta'
                    ? 'table-warning'
                    : ''
                }
              >
                <td className="fw-bold">#{row.id_registro}</td>
                <td>{row.data_hora}</td>
                <td>{row.modelo_pneu}</td>
                <td>{row.turno}</td>
                <td>
                  <span
                    className={
                      'badge ' +
                      (row.status_ciclo === 'Normal'
                        ? 'bg-success'
                        : row.status_ciclo === 'Alerta'
                        ? 'bg-warning text-dark'
                        : 'bg-danger')
                    }
                  >
                    {row.status_ciclo}
                  </span>
                </td>
                <td>{row.temperatura_molde_c.toFixed(1)}</td>
                <td className="fw-semibold">{row.pressao_interna_bar.toFixed(2)}</td>
                <td>{row.tempo_ciclo_min}</td>
                <td>{row.vibracao_mm_s} mm/s</td>
                <td>{row.consumo_kwh}</td>
                <td>{row.cura_pct}%</td>
                <td>{row.eficiencia_ciclo_pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card-footer d-flex justify-content-between align-items-center py-2 small">
        <span className="text-muted">
          Página {paginaAtual} de {totalPaginas}
        </span>
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={paginaAtual === 1}
            onClick={() => setPaginaAtual(1)}
          >
            « Primeira
          </button>
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={paginaAtual === 1}
            onClick={() => setPaginaAtual((p) => p - 1)}
          >
            ‹ Anterior
          </button>
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={paginaAtual === totalPaginas}
            onClick={() => setPaginaAtual((p) => p + 1)}
          >
            Próxima ›
          </button>
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={paginaAtual === totalPaginas}
            onClick={() => setPaginaAtual(totalPaginas)}
          >
            Última »
          </button>
        </div>
      </div>
    </div>
  );
}
