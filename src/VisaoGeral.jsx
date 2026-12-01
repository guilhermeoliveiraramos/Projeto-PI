import React, { useState, useMemo } from 'react';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

export default function VisaoGeral({ dados, config, t, onAvancarCiclo }) {
  const [aba, setAba] = useState('pressao');
  const ultimo = dados.at(-1);

  const fator = config.unidadePressao === 'psi' ? 14.5038 : 1;
  const un = config.unidadePressao === 'psi' ? 'psi' : 'bar';
  const fmt = (val) => (val * fator).toFixed(config.unidadePressao === 'psi' ? 1 : 2);

  const limPressao = Number(fmt(config.pressaoCritica));
  const sobrePressao = ultimo ? ultimo.pressao_interna_bar > config.pressaoCritica : false;
  const tempAcima = ultimo ? ultimo.temperatura_molde_c > config.tempMaxima : false;
  const cicloAcima = ultimo ? ultimo.tempo_ciclo_min > config.tempoCicloMeta : false;
  const intertravado = config.travaObrigatoria && (ultimo?.status_ciclo === 'Intertravado' || sobrePressao);
  const ultimos15 = dados.slice(-15);

  const opts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#cbd5e1' } } },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } },
      y: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } }
    }
  };

  const optsRosca = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } }
  };

  const dataPressao = {
    labels: ultimos15.map((d) => String(d.data_hora || '').slice(11, 16)),
    datasets: Array.of(
      {
        label: `Pressão (${un})`,
        data: ultimos15.map((d) => Number(fmt(d.pressao_interna_bar))),
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.15)',
        fill: true,
        tension: 0.3
      },
      {
        label: `Max (${limPressao} ${un})`,
        data: ultimos15.map(() => limPressao),
        borderColor: '#ef4444',
        borderDash: Array.of(5, 5),
        fill: false,
        pointRadius: 0
      }
    )
  };

  const dataStatus = {
    labels: Array.of('Normal', 'Alerta', 'Intertravado'),
    datasets: Array.of({
      data: Array.of(
        dados.filter((d) => d.status_ciclo === 'Normal').length,
        dados.filter((d) => d.status_ciclo === 'Alerta').length,
        dados.filter((d) => d.status_ciclo === 'Intertravado').length
      ),
      backgroundColor: Array.of('#22c55e', '#f59e0b', '#ef4444'),
      borderWidth: 0
    })
  };

  const dataModelos = {
    labels: Array.of('Passeio', 'SUV', 'Utilitário', 'Carga'),
    datasets: Array.of({
      data: Array.of(
        dados.filter((d) => d.modelo_pneu === 'Pneu_Passeio').length,
        dados.filter((d) => d.modelo_pneu === 'Pneu_SUV').length,
        dados.filter((d) => d.modelo_pneu === 'Pneu_Utilitario').length,
        dados.filter((d) => d.modelo_pneu === 'Pneu_Carga').length
      ),
      backgroundColor: Array.of('#38bdf8', '#22c55e', '#f59e0b', '#a855f7'),
      borderWidth: 0
    })
  };

  const dataSaudeMaquina = {
    labels: ultimos15.map((d) => String(d.data_hora || '').slice(11, 16)),
    datasets: Array.of(
      {
        label: 'Vibração (mm/s)',
        data: ultimos15.map((d) => d.vibracao_mm_s),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.15)',
        fill: true,
        tension: 0.3
      },
      {
        label: 'kWh / 10',
        data: ultimos15.map((d) => Number((d.consumo_kwh / 10).toFixed(2))),
        borderColor: '#a855f7',
        fill: false,
        tension: 0.3
      }
    )
  };

  const dataTurnos = useMemo(() => {
    const turnos = Array.of('Manhã', 'Tarde', 'Noite');
    const efic = turnos.map((tn) => {
      const l = dados.filter((d) => d.turno === tn);
      return l.length ? Number((l.reduce((a, b) => a + b.eficiencia_ciclo_pct, 0) / l.length).toFixed(1)) : 0;
    });
    const kwh = turnos.map((tn) => {
      const l = dados.filter((d) => d.turno === tn);
      return l.length ? Number((l.reduce((a, b) => a + b.consumo_kwh, 0) / l.length).toFixed(1)) : 0;
    });

    return {
      labels: turnos,
      datasets: Array.of(
        { label: 'Eficiência (%)', data: efic, backgroundColor: '#38bdf8', borderRadius: 6 },
        { label: 'Consumo (kWh)', data: kwh, backgroundColor: '#6366f1', borderRadius: 6 }
      )
    };
  }, [dados]);

  return (
    <main className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="h4 text-primary mb-1">{t.resumoTitulo}</h2>
          <p className="text-secondary small mb-0">{t.ciclo} #{ultimo?.id_registro} • {ultimo?.data_hora} ({dados.length} {t.lidos})</p>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-primary btn-sm" onClick={onAvancarCiclo}>{t.btnProximo}</button>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => window.print()}>{t.btnPdf}</button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className={'card border-0 shadow-sm border-start border-4 ' + (tempAcima ? 'border-danger' : 'border-primary')}>
            <div className="card-body py-2">
              <h6 className="text-muted text-uppercase small mb-1">{t.kpiTemp} ({config.tempMaxima}°C)</h6>
              <h4 className={'fw-bold mb-0 ' + (tempAcima ? 'text-danger' : '')}>{ultimo ? ultimo.temperatura_molde_c.toFixed(1) + ' °C' : '--'}</h4>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className={'card border-0 shadow-sm border-start border-4 ' + (cicloAcima ? 'border-warning' : 'border-info')}>
            <div className="card-body py-2">
              <h6 className="text-muted text-uppercase small mb-1">{t.kpiCiclo} ({config.tempoCicloMeta}m)</h6>
              <h4 className={'fw-bold mb-0 ' + (cicloAcima ? 'text-warning' : '')}>{ultimo ? ultimo.tempo_ciclo_min + ' min' : '--'}</h4>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className={'card border-0 shadow-sm border-start border-4 ' + (intertravado ? 'border-danger' : 'border-success')}>
            <div className="card-body py-2">
              <h6 className="text-muted text-uppercase small mb-1">{t.kpiTrava}</h6>
              <h4 className={'fw-bold mb-0 ' + (intertravado ? 'text-danger' : 'text-success')}>
                {intertravado ? t.travaTravada : config.travaObrigatoria ? t.travaOk : t.travaLivre}
              </h4>
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className={'card border-0 shadow-sm border-start border-4 ' + (sobrePressao ? 'border-danger' : 'border-success')}>
            <div className="card-body py-2">
              <h6 className="text-muted text-uppercase small mb-1">{t.kpiPressao} ({un})</h6>
              <h4 className={'fw-bold mb-0 ' + (sobrePressao ? 'text-danger' : 'text-success')}>
                {ultimo ? `${fmt(ultimo.pressao_interna_bar)} ${un}` : '--'}
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-header d-flex justify-content-between align-items-center py-2">
          <h3 className="card-title h6 fw-bold mb-0 text-primary">{t.analiseTitulo}</h3>
          <div className="btn-group btn-group-sm">
            <button className={'btn ' + (aba === 'pressao' ? 'btn-primary' : 'btn-outline-primary')} onClick={() => setAba('pressao')}>{t.abaPressao}</button>
            <button className={'btn ' + (aba === 'metas' ? 'btn-primary' : 'btn-outline-primary')} onClick={() => setAba('metas')}>{t.abaMetas}</button>
          </div>
        </div>
        <div className="card-body">
          {aba === 'pressao' && (
            <div style={{ height: '270px' }}>
              <Line data={dataPressao} options={opts} />
            </div>
          )}
          {aba === 'metas' && (
            <div className="row g-4">
              <div className="col-md-6" style={{ height: '270px' }}>
                <Doughnut data={dataStatus} options={optsRosca} />
              </div>
              <div className="col-md-6" style={{ height: '270px' }}>
                <Doughnut data={dataModelos} options={optsRosca} />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card shadow-sm h-100">
            <div className="card-header py-2">
              <h3 className="card-title h6 fw-bold mb-0 text-primary">{t.grafSaude}</h3>
            </div>
            <div className="card-body">
              <div style={{ height: '240px' }}>
                <Line data={dataSaudeMaquina} options={opts} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card shadow-sm h-100">
            <div className="card-header py-2">
              <h3 className="card-title h6 fw-bold mb-0 text-primary">{t.grafTurnos}</h3>
            </div>
            <div className="card-body">
              <div style={{ height: '240px' }}>
                <Bar data={dataTurnos} options={opts} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
