
import React, { useState } from 'react';
import { IDIOMAS } from '../utils/idiomas';
import { Automacao } from '../components/Automacao';

import {
  Thermometer,
  Gauge,
  Clock,
  Lock,
  Bell,
  SlidersHorizontal,
  Save,
  RotateCcw,
  Mail,
  Smartphone,
  Globe,
  CheckCircle2,
  Cpu
} from 'lucide-react';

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

    const novoValor =
      type === 'checkbox'
        ? checked
        : type === 'number'
          ? Number(value)
          : value;

    const atualizado = { ...formData, [id]: novoValor };

    setFormData(atualizado);

    if (id === 'idioma' && setConfig) {
      setConfig(atualizado);
      localStorage.setItem(
        'operacao_segura_config',
        JSON.stringify(atualizado)
      );
    }
  };

  const handleSave = (e) => {
    if (e) e.preventDefault();

    if (setConfig) setConfig(formData);

    localStorage.setItem(
      'operacao_segura_config',
      JSON.stringify(formData)
    );

    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleReset = () => {
    setFormData(CONFIG_PADRAO);

    if (setConfig) setConfig(CONFIG_PADRAO);

    localStorage.setItem(
      'operacao_segura_config',
      JSON.stringify(CONFIG_PADRAO)
    );
  };

  const t = IDIOMAS[formData.idioma] || IDIOMAS['pt-BR'];

  return (
    <main className="config-page">

      {/* CABEÇALHO */}
      <div className="config-header">
        <div>
          <div className="config-eyebrow">
            <SlidersHorizontal size={15} />
            CENTRAL DE CONTROLE
          </div>

          <h2>{t.confTitulo}</h2>
          <p>{t.confSub}</p>
        </div>

        <div className="config-actions">
          <button
            type="button"
            className="config-btn config-btn-reset"
            onClick={handleReset}
          >
            <RotateCcw size={17} />
            {t.btnRestaurar}
          </button>

          <button
            type="button"
            className="config-btn config-btn-save"
            onClick={handleSave}
          >
            <Save size={17} />
            {t.btnSalvar}
          </button>
        </div>
      </div>

      {/* MENSAGEM DE SUCESSO */}
      {showSuccess && (
        <div className="config-success">
          <CheckCircle2 size={19} />
          {t.salvoMsg}
        </div>
      )}

      {/* CARD PRINCIPAL */}
      <div className="config-panel">

        {/* ABAS */}
        <div className="config-tabs">

          <button
            type="button"
            className={
              activeTab === 'limites'
                ? 'config-tab active'
                : 'config-tab'
            }
            onClick={() => setActiveTab('limites')}
          >
            <Thermometer size={19} />
            {t.abaLimites}
          </button>

          <button
            type="button"
            className={
              activeTab === 'notificacoes'
                ? 'config-tab active'
                : 'config-tab'
            }
            onClick={() => setActiveTab('notificacoes')}
          >
            <Bell size={19} />
            {t.abaNotif}
          </button>

          <button
            type="button"
            className={
              activeTab === 'preferencias'
                ? 'config-tab active'
                : 'config-tab'
            }
            onClick={() => setActiveTab('preferencias')}
          >
            <SlidersHorizontal size={19} />
            {t.abaPref}
          </button>

          {/* NOVA ABA AUTOMAÇÃO */}
          <button
            type="button"
            className={
              activeTab === 'automacao'
                ? 'config-tab active'
                : 'config-tab'
            }
            onClick={() => setActiveTab('automacao')}
          >
            <Cpu size={19} />
            Automação
          </button>

        </div>

        {/* CONTEÚDO */}
        <div className="config-content">

          {/* LIMITES OPERACIONAIS */}
          {activeTab === 'limites' && (
            <>
              <div className="config-section-title">
                <h3>Parâmetros operacionais</h3>
                <p>
                  Defina os limites e condições de segurança do processo.
                </p>
              </div>

              <div className="config-grid">

                <div className="config-field">
                  <label htmlFor="tempMaxima">
                    <Thermometer size={17} />
                    Temperatura máxima
                  </label>

                  <div className="config-input-wrap">
                    <input
                      type="number"
                      step="0.5"
                      id="tempMaxima"
                      value={formData.tempMaxima}
                      onChange={handleChange}
                    />
                    <span>°C</span>
                  </div>

                  <small>
                    Limite máximo permitido no processo.
                  </small>
                </div>

                <div className="config-field">
                  <label htmlFor="pressaoCritica">
                    <Gauge size={17} />
                    Pressão crítica
                  </label>

                  <div className="config-input-wrap">
                    <input
                      type="number"
                      step="0.1"
                      id="pressaoCritica"
                      value={formData.pressaoCritica}
                      onChange={handleChange}
                    />
                    <span>bar</span>
                  </div>

                  <small>
                    Pressão máxima de referência.
                  </small>
                </div>

                <div className="config-field">
                  <label htmlFor="tempoCicloMeta">
                    <Clock size={17} />
                    Meta de ciclo
                  </label>

                  <div className="config-input-wrap">
                    <input
                      type="number"
                      step="0.5"
                      id="tempoCicloMeta"
                      value={formData.tempoCicloMeta}
                      onChange={handleChange}
                    />
                    <span>min</span>
                  </div>

                  <small>
                    Tempo desejado para conclusão do ciclo.
                  </small>
                </div>

                <div className="config-option">
                  <div className="config-option-icon">
                    <Lock size={21} />
                  </div>

                  <div className="config-option-info">
                    <strong>Trava obrigatória</strong>
                    <small>
                      Exigir trava ativa durante a operação.
                    </small>
                  </div>

                  <label className="config-switch">
                    <input
                      type="checkbox"
                      id="travaObrigatoria"
                      checked={formData.travaObrigatoria}
                      onChange={handleChange}
                    />
                    <span></span>
                  </label>
                </div>

              </div>
            </>
          )}

          {/* NOTIFICAÇÕES */}
          {activeTab === 'notificacoes' && (
            <>
              <div className="config-section-title">
                <h3>Central de notificações</h3>
                <p>
                  Defina os contatos para recebimento de alertas.
                </p>
              </div>

              <div className="config-grid">

                <div className="config-field">
                  <label htmlFor="emailAlerta">
                    <Mail size={17} />
                    E-mail de alerta
                  </label>

                  <input
                    type="email"
                    id="emailAlerta"
                    value={formData.emailAlerta}
                    onChange={handleChange}
                  />

                  <small>
                    Endereço responsável pelos alertas.
                  </small>
                </div>

                <div className="config-field">
                  <label htmlFor="telefoneSMS">
                    <Smartphone size={17} />
                    Telefone SMS
                  </label>

                  <input
                    type="text"
                    id="telefoneSMS"
                    value={formData.telefoneSMS}
                    onChange={handleChange}
                  />

                  <small>
                    Número para recebimento de mensagens.
                  </small>
                </div>

                <div className="config-option">
                  <div className="config-option-icon">
                    <Bell size={21} />
                  </div>

                  <div className="config-option-info">
                    <strong>Alerta de sobrepressão</strong>
                    <small>
                      Notificar quando houver sobrepressão.
                    </small>
                  </div>

                  <label className="config-switch">
                    <input
                      type="checkbox"
                      id="checkSobrepressao"
                      checked={formData.checkSobrepressao}
                      onChange={handleChange}
                    />
                    <span></span>
                  </label>
                </div>

                <div className="config-option">
                  <div className="config-option-icon">
                    <Lock size={21} />
                  </div>

                  <div className="config-option-info">
                    <strong>Falha de trava</strong>
                    <small>
                      Notificar falhas no sistema de trava.
                    </small>
                  </div>

                  <label className="config-switch">
                    <input
                      type="checkbox"
                      id="checkFalhaTrava"
                      checked={formData.checkFalhaTrava}
                      onChange={handleChange}
                    />
                    <span></span>
                  </label>
                </div>

                <div className="config-option">
                  <div className="config-option-icon">
                    <Clock size={21} />
                  </div>

                  <div className="config-option-info">
                    <strong>Desvio da meta</strong>
                    <small>
                      Notificar quando o ciclo sair da meta.
                    </small>
                  </div>

                  <label className="config-switch">
                    <input
                      type="checkbox"
                      id="checkDesvioMeta"
                      checked={formData.checkDesvioMeta}
                      onChange={handleChange}
                    />
                    <span></span>
                  </label>
                </div>

              </div>
            </>
          )}

          {/* PREFERÊNCIAS */}
          {activeTab === 'preferencias' && (
            <>
              <div className="config-section-title">
                <h3>Preferências do sistema</h3>
                <p>
                  Personalize o idioma e as unidades de exibição.
                </p>
              </div>

              <div className="config-grid">

                <div className="config-field">
                  <label htmlFor="idioma">
                    <Globe size={17} />
                    {t.labelIdioma}
                  </label>

                  <select
                    id="idioma"
                    value={formData.idioma}
                    onChange={handleChange}
                  >
                    <option value="pt-BR">
                      Português (Brasil)
                    </option>
                    <option value="en-US">
                      English (US)
                    </option>
                    <option value="es-ES">
                      Español
                    </option>
                  </select>

                  <small>
                    Idioma utilizado na interface.
                  </small>
                </div>

                <div className="config-field">
                  <label htmlFor="unidadePressao">
                    <Gauge size={17} />
                    {t.labelUnidade}
                  </label>

                  <select
                    id="unidadePressao"
                    value={formData.unidadePressao}
                    onChange={handleChange}
                  >
                    <option value="bar">
                      Bar (bar)
                    </option>
                    <option value="psi">
                      PSI (lbf/in²)
                    </option>
                  </select>

                  <small>
                    Unidade utilizada para exibir pressão.
                  </small>
                </div>

                <div className="config-option">
                  <div className="config-option-icon">
                    <Lock size={21} />
                  </div>

                  <div className="config-option-info">
                    <strong>Conexão SSL</strong>
                    <small>
                      Habilitar configuração SSL do gateway.
                    </small>
                  </div>

                  <label className="config-switch">
                    <input
                      type="checkbox"
                      id="sslEnable"
                      checked={formData.sslEnable}
                      onChange={handleChange}
                    />
                    <span></span>
                  </label>
                </div>

              </div>
            </>
          )}

          {/* AUTOMAÇÃO */}
          {activeTab === 'automacao' && (
            <Automacao />
          )}

        </div>
      </div>
    </main>
  );
}

export default Config;
