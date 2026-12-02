
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import api from '../services/api';

import '../styles/Historico.css';

export function Historico() {
    const [atualizacaoAutomatica, setAtualizacaoAutomatica] = useState(true);
    const [ciclos, setCiclos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [ultimaAtualizacao, setUltimaAtualizacao] = useState(null);

    const requisicaoAtual = useRef(0);

    const [buscaId, setBuscaId] = useState('');
    const [filtroStatus, setFiltroStatus] = useState('Todos');
    const [filtroModelo, setFiltroModelo] = useState('Todos');
    const [filtroTurno, setFiltroTurno] = useState('Todos');

    const [paginaAtual, setPaginaAtual] = useState(1);
    const itensPorPagina = 15;

    // ==========================================
    // CARREGAMENTO DO HISTÓRICO
    // ==========================================

    const carregarHistorico = useCallback(async (inicial = false) => {
        const idRequisicao = ++requisicaoAtual.current;

        if (inicial) {
            setCarregando(true);
        }

        try {
            const resposta = await api.get('/ciclos');

            if (idRequisicao !== requisicaoAtual.current) {
                return;
            }

            if (Array.isArray(resposta.data)) {
                setCiclos([...resposta.data].reverse());
                setErro('');
                setUltimaAtualizacao(new Date());
            } else {
                throw new Error('Resposta inválida da API.');
            }

        } catch (error) {
            if (idRequisicao !== requisicaoAtual.current) {
                return;
            }

            console.error('Erro ao atualizar histórico:', error);

            setErro('Não foi possível atualizar o histórico.');

        } finally {
            if (idRequisicao === requisicaoAtual.current) {
                setCarregando(false);
            }
        }
    }, []);

    // CARREGAMENTO INICIAL: executa somente quando a página é aberta
    useEffect(() => {
        carregarHistorico(true);

        return () => {
            requisicaoAtual.current++;
        };
    }, [carregarHistorico]);

    // ATUALIZAÇÃO DOS DADOS PELA API A CADA 5 SEGUNDOS
    useEffect(() => {
        if (!atualizacaoAutomatica) return;

        const intervalo = setInterval(() => {
            carregarHistorico(false);
        }, 5000);

        return () => clearInterval(intervalo);
    }, [carregarHistorico, atualizacaoAutomatica]);

    // ==========================================
    // MODELOS DISPONÍVEIS
    // ==========================================

    const modelos = useMemo(() => {
        return [...new Set(
            ciclos
                .map(c => c.pneu?.modeloPneu)
                .filter(Boolean)
        )];
    }, [ciclos]);

    // ==========================================
    // FILTROS
    // ==========================================

    const dadosFiltrados = useMemo(() => {
        return ciclos.filter(c => {
            const passaId =
                String(c.idCiclo ?? '').includes(buscaId.trim());

            const passaStatus =
                filtroStatus === 'Todos' ||
                c.statusCiclo === filtroStatus;

            const passaModelo =
                filtroModelo === 'Todos' ||
                c.pneu?.modeloPneu === filtroModelo;

            const passaTurno =
                filtroTurno === 'Todos' ||
                c.turno === filtroTurno;

            return passaId && passaStatus && passaModelo && passaTurno;
        });
    }, [ciclos, buscaId, filtroStatus, filtroModelo, filtroTurno]);

    // ==========================================
    // PAGINAÇÃO
    // ==========================================

    const totalPaginas = Math.max(
        1,
        Math.ceil(dadosFiltrados.length / itensPorPagina)
    );
    // ROTAÇÃO AUTOMÁTICA: EXIBE 15 REGISTROS DIFERENTES A CADA 5 SEGUNDOS
    useEffect(() => {
        if (!atualizacaoAutomatica || totalPaginas <= 1) return;

        const intervalo = setInterval(() => {
            setPaginaAtual(pagina => (
                pagina >= totalPaginas ? 1 : pagina + 1
            ));
        }, 5000);

        return () => clearInterval(intervalo);
    }, [atualizacaoAutomatica, totalPaginas]);

    const paginaSegura = Math.min(paginaAtual, totalPaginas);

    const registrosPaginados = dadosFiltrados.slice(
        (paginaSegura - 1) * itensPorPagina,
        paginaSegura * itensPorPagina
    );

    // ==========================================
    // ESTATÍSTICAS
    // ==========================================

    const totalConcluidos = ciclos.filter(
        c =>
            c.statusCiclo === 'Normal' ||
            c.statusCiclo === 'Concluído'
    ).length;

    const totalAlertas = ciclos.filter(
        c => c.statusCiclo === 'Alerta'
    ).length;

    // ==========================================
    // AÇÕES
    // ==========================================

    function limparFiltros() {
        setBuscaId('');
        setFiltroStatus('Todos');
        setFiltroModelo('Todos');
        setFiltroTurno('Todos');
        setPaginaAtual(1);
    }

    function alterarFiltro(callback, valor) {
        callback(valor);
        setPaginaAtual(1);
    }

    // ==========================================
    // CARREGAMENTO INICIAL
    // ==========================================

    if (carregando && ciclos.length === 0) {
        return (
            <div className="historico-loading">
                Carregando histórico...
            </div>
        );
    }

    // ==========================================
    // INTERFACE
    // ==========================================

    return (
        <main className="historico-page">

            <header className="historico-header">
                <div>
                    <span className="historico-eyebrow">
                        REGISTROS OPERACIONAIS
                    </span>

                    <h2>Histórico de Ciclos</h2>

                    <p>
                        Consulte e acompanhe os ciclos registrados no sistema.
                    </p>

                    <small>
                        {ultimaAtualizacao
                            ? `Última atualização: ${ultimaAtualizacao.toLocaleTimeString('pt-BR')}`
                            : 'Aguardando atualização...'
                        }
                        {' · '}
                        {atualizacaoAutomatica
                            ? 'Atualização e rotação automáticas a cada 5 segundos'
                            : 'Atualização e rotação automáticas pausadas'
                        }
                    </small>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                        type="button"
                        className="historico-refresh"
                        onClick={() => carregarHistorico(false)}
                        disabled={carregando}
                    >
                        {carregando ? 'Atualizando...' : '↻ Atualizar agora'}
                    </button>

                    <button
                        type="button"
                        className="historico-refresh"
                        onClick={() => setAtualizacaoAutomatica(prev => !prev)}
                    >
                        {atualizacaoAutomatica
                            ? '⏸ Parar automático'
                            : '▶ Iniciar automático'}
                    </button>
                </div>
            </header>

            {erro && (
                <div className="historico-erro">
                    {erro}
                    <button
                        type="button"
                        onClick={() => carregarHistorico(false)}
                    >
                        Tentar novamente
                    </button>
                </div>
            )}

            <section className="historico-stats">

                <div className="historico-stat">
                    <span>Total de ciclos</span>
                    <strong>{ciclos.length}</strong>
                    <small>Registros encontrados na API</small>
                </div>

                <div className="historico-stat">
                    <span>Ciclos concluídos</span>
                    <strong>{totalConcluidos}</strong>
                    <small>Normal ou Concluído</small>
                </div>

                <div className="historico-stat">
                    <span>Ciclos em alerta</span>
                    <strong>{totalAlertas}</strong>
                    <small>Com status Alerta</small>
                </div>

            </section>

            <section className="historico-panel">

                <div className="historico-panel-header">
                    <div>
                        <h3>Registros de produção</h3>
                        <p>{dadosFiltrados.length} registros encontrados</p>
                    </div>
                </div>

                <div className="historico-filtros">

                    <input
                        type="text"
                        placeholder="Buscar por ID..."
                        value={buscaId}
                        onChange={e =>
                            alterarFiltro(setBuscaId, e.target.value)
                        }
                    />

                    <select
                        value={filtroModelo}
                        onChange={e =>
                            alterarFiltro(setFiltroModelo, e.target.value)
                        }
                    >
                        <option value="Todos">Todos os modelos</option>

                        {modelos.map(modelo => (
                            <option key={modelo} value={modelo}>
                                {modelo}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filtroStatus}
                        onChange={e =>
                            alterarFiltro(setFiltroStatus, e.target.value)
                        }
                    >
                        <option value="Todos">Todos os status</option>
                        <option value="Concluído">Concluído</option>
                        <option value="Normal">Normal</option>
                        <option value="Alerta">Alerta</option>
                        <option value="Intertravado">Intertravado</option>
                    </select>

                    <select
                        value={filtroTurno}
                        onChange={e =>
                            alterarFiltro(setFiltroTurno, e.target.value)
                        }
                    >
                        <option value="Todos">Todos os turnos</option>
                        <option value="Manhã">Manhã</option>
                        <option value="Tarde">Tarde</option>
                        <option value="Noite">Noite</option>
                    </select>

                    <button
                        type="button"
                        className="historico-clear"
                        onClick={limparFiltros}
                    >
                        Limpar filtros
                    </button>

                </div>

                <div className="historico-table-wrapper">
                    <table className="historico-table">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Pneu</th>
                                <th>Data / Hora</th>
                                <th>Turno</th>
                                <th>Status</th>
                                <th>Tempo</th>
                                <th>Cura</th>
                                <th>Eficiência</th>
                            </tr>
                        </thead>

                        <tbody>
                            {registrosPaginados.length > 0 ? (
                                registrosPaginados.map(c => (
                                    <tr key={c.idCiclo}>
                                        <td className="historico-id">
                                            #{c.idCiclo}
                                        </td>

                                        <td>
                                            {c.pneu?.modeloPneu || c.idPneu || '-'}
                                        </td>

                                        <td>
                                            {c.dataHora
                                                ? new Date(c.dataHora).toLocaleString('pt-BR')
                                                : '-'}
                                        </td>

                                        <td>{c.turno || '-'}</td>

                                        <td>
                                            <span className={
                                                'historico-status ' +
                                                (
                                                    c.statusCiclo === 'Concluído' ||
                                                        c.statusCiclo === 'Normal'
                                                        ? 'status-ok'
                                                        : c.statusCiclo === 'Alerta'
                                                            ? 'status-alerta'
                                                            : 'status-danger'
                                                )
                                            }>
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

                <div className="historico-pagination">

                    <span>
                        Página {paginaSegura} de {totalPaginas}
                        ({dadosFiltrados.length} registros)
                    </span>

                    <div className="historico-page-buttons">

                        <button
                            type="button"
                            disabled={paginaSegura === 1}
                            onClick={() => setPaginaAtual(1)}
                        >
                            « Primeira
                        </button>

                        <button
                            type="button"
                            disabled={paginaSegura === 1}
                            onClick={() => setPaginaAtual(p => p - 1)}
                        >
                            ‹ Anterior
                        </button>

                        <button
                            type="button"
                            disabled={paginaSegura === totalPaginas}
                            onClick={() => setPaginaAtual(p => p + 1)}
                        >
                            Próxima ›
                        </button>

                        <button
                            type="button"
                            disabled={paginaSegura === totalPaginas}
                            onClick={() => setPaginaAtual(totalPaginas)}
                        >
                            Última »
                        </button>

                    </div>
                </div>

            </section>
        </main>
    );
}

export default Historico;