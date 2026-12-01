import React, { useState } from 'react';
import { IDIOMAS } from './idiomas';

export const CONFIG_PADRAO = {
  tempMaxima: 175,
  pressaoCritica: 17.2,
  tempoCicloMeta: 13.0,
  travaObrigatoria: true,
  ipGateway: '192.168.1.150',
  portaGateway: 1883,
  freqAtualizacao: '3000',
  sslEnable: true,
  emailAlerta: 'supervisao.planta@fabrica.com',
  telefoneSMS: '+55 71 99999-8888',
  checkSobrepressao: true,
  checkFalhaTrava: true,
  checkDesvioMeta: false,
  idioma: 'pt-BR',
  unidadePressao: 'bar'
};

function Config({ config, setConfig }) {
  const [activeTab, setActiveTab] = useState('limites');
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState(config || CONFIG_PADRAO);

  const handleChange = (e) => {
    const { id, type, checked, value } = e.target;
    const novoValor = type === 'checkbox' ? checked : type === 'number' ? Number(value) : value;
    const atualizado = { ...formData, [id]: novoValor };
    setFormData(atualizado);

    if (id === 'idioma' && setConfig) {
      setConfig(atualizado);
      localStorage.setItem('operacao_segura_config', JSON.stringify(atualizado));
    }
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();
    if (setConfig) setConfig(formData);
    localStorage.setItem('operacao_segura_config', JSON.stringify(formData));
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleReset = () => {
    setFormData(CONFIG_PADRAO);
    if (setConfig) setConfig(CONFIG_PADRAO);
    localStorage.setItem('operacao_segura_config', JSON.stringify(CONFIG_PADRAO));
  };

  const t = IDIOMAS[formData.idioma] || IDIOMAS['pt-BR'];

  return (
    <main className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="h4 text-primary mb-1">{t.confTitulo}</h2>
          <p className="text-secondary small mb-0">{t.confSub}</p>
        </div>
        <div>
          <button type="button" className="btn btn-outline-secondary btn-sm me-2" onClick={handleReset}>{t.btnRestaurar}</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>{t.btnSalvar}</button>
        </div>
      </div>

      {showSuccess && <div className="alert alert-success py-2 small">{t.salvoMsg}</div>}

      <div className="card shadow-sm border-0">
        <div className="card-header border-bottom pt-3 pb-0">
          <ul className="nav nav-tabs card-header-tabs">
            <li className="nav-item">
              <button type="button" className={'nav-link fw-bold ' + (activeTab === 'limites' ? 'active' : '')} onClick={() => setActiveTab('limites')}>{t.abaLimites}</button>
            </li>
            <li className="nav-item">
              <button type="button" className={'nav-link fw-bold ' + (activeTab === 'iot' ? 'active' : '')} onClick={() => setActiveTab('iot')}>{t.abaIot}</button>
            </li>
            <li className="nav-item">
              <button type="button" className={'nav-link fw-bold ' + (activeTab === 'notificacoes' ? 'active' : '')} onClick={() => setActiveTab('notificacoes')}>{t.abaNotif}</button>
            </li>
            <li className="nav-item">
              <button type="button" className={'nav-link fw-bold ' + (activeTab === 'preferencias' ? 'active' : '')} onClick={() => setActiveTab('preferencias')}>{t.abaPref}</button>
            </li>
          </ul>
        </div>

        <div className="card-body p-4">
          <form onSubmit={handleSave}>
            {activeTab === 'limites' && (
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="tempMaxima" className="form-label small text-uppercase">Temp. Max (°C)</label>
                  <input type="number" step="0.5" className="form-control" id="tempMaxima" value={formData.tempMaxima} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="pressaoCritica" className="form-label small text-uppercase">Pressão Crítica (bar)</label>
                  <input type="number" step="0.1" className="form-control" id="pressaoCritica" value={formData.pressaoCritica} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="tempoCicloMeta" className="form-label small text-uppercase">Meta Ciclo (min)</label>
                  <input type="number" step="0.5" className="form-control" id="tempoCicloMeta" value={formData.tempoCicloMeta} onChange={handleChange} />
                </div>
                <div className="col-md-6 d-flex align-items-center">
                  <div className="form-check form-switch mt-3">
                    <input className="form-check-input" type="checkbox" id="travaObrigatoria" checked={formData.travaObrigatoria} onChange={handleChange} />
                    <label className="form-check-label" htmlFor="travaObrigatoria">Trava = 1</label>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'iot' && (
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="ipGateway" className="form-label small text-uppercase">IP Gateway MQTT</label>
                  <input type="text" className="form-control" id="ipGateway" value={formData.ipGateway} onChange={handleChange} />
                </div>
                <div className="col-md-3">
                  <label htmlFor="portaGateway" className="form-label small text-uppercase">Porta</label>
                  <input type="number" className="form-control" id="portaGateway" value={formData.portaGateway} onChange={handleChange} />
                </div>
                <div className="col-md-3">
                  <label htmlFor="freqAtualizacao" className="form-label small text-uppercase">Frequência</label>
                  <select className="form-select" id="freqAtualizacao" value={formData.freqAtualizacao} onChange={handleChange}>
                    <option value="1000">1s</option>
                    <option value="3000">3s</option>
                    <option value="5000">5s</option>
                    <option value="0">Manual</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === 'notificacoes' && (
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="emailAlerta" className="form-label small text-uppercase">E-mail</label>
                  <input type="email" className="form-control" id="emailAlerta" value={formData.emailAlerta} onChange={handleChange} />
                </div>
                <div className="col-md-6">
                  <label htmlFor="telefoneSMS" className="form-label small text-uppercase">SMS</label>
                  <input type="text" className="form-control" id="telefoneSMS" value={formData.telefoneSMS} onChange={handleChange} />
                </div>
              </div>
            )}

            {activeTab === 'preferencias' && (
              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="idioma" className="form-label small text-uppercase">{t.labelIdioma}</label>
                  <select className="form-select" id="idioma" value={formData.idioma} onChange={handleChange}>
                    <option value="pt-BR">Português (Brasil)</option>
                    <option value="en-US">English (US)</option>
                    <option value="es-ES">Español</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label htmlFor="unidadePressao" className="form-label small text-uppercase">{t.labelUnidade}</label>
                  <select className="form-select" id="unidadePressao" value={formData.unidadePressao} onChange={handleChange}>
                    <option value="bar">Bar (bar)</option>
                    <option value="psi">PSI (lbf/in²)</option>
                  </select>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}

export default Config;
