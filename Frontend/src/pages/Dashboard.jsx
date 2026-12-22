
import { useState, useEffect, useMemo, useCallback } from 'react';

import {
    ResponsiveContainer,
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    Legend,
    ReferenceLine
} from 'recharts';

import api from '../services/api';

// ==========================================
// CONFIGURAÇÕES PADRÃO
// ==========================================

const CONFIG_PADRAO = {
    pressaoCritica: 22.0,
    tempMaxima: 185.0,
    tempoCicloMeta: 15,
    travaObrigatoria: true
};

// ==========================================
// CORES DOS GRÁFICOS
// ==========================================

const CORES_STATUS = [
    '#22c55e',
    '#f59e0b',
    '#ef4444'
];

const CORES_MODELOS = [
    '#38bdf8',
    '#22c55e',
    '#f59e0b',
    '#a855f7',
    '#ec4899',
    '#14b8a6',
    '#f97316',
    '#8b5cf6',
    '#eab308',
    '#06b6d4'
];

// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

export function Dashboard() {

    const [resumo, setResumo] = useState(null);

    const [atualizacaoAutomatica, setAtualizacaoAutomatica] = useState(true);

    const [ultimaAtualizacao, setUltimaAtualizacao] = useState(null);

    const [filtroArquivo, setFiltroArquivo] = useState('TODOS');

    const [filtroTurno, setFiltroTurno] = useState('TODOS');

    const [unidadePressao, setUnidadePressao] = useState('bar');

    const [aba, setAba] = useState('pressao');

    const [carregando, setCarregando] = useState(true);

    const [erro, setErro] = useState('');

    // ==========================================
    // CARREGAMENTO DOS DADOS
    // ==========================================

    const carregarDados = useCallback(async () => {

        setCarregando(true);
        setErro('');

        try {

            const resposta = await api.get('/dashboard/resumo', {
                params: {
                    arquivoId: filtroArquivo,
                    turno: filtroTurno
                }
            });

            setResumo(resposta.data);
            setUltimaAtualizacao(new Date());

        } catch (erroApi) {

            console.error(
                'Erro ao carregar dashboard:',
                erroApi
            );

            setErro(
                'Não foi possível carregar os dados do dashboard.'
            );

        } finally {

            setCarregando(false);

        }

    }, [filtroArquivo, filtroTurno]);

    // ==========================================
    // CARREGAMENTO INICIAL
    // ==========================================

    useEffect(() => {

        carregarDados();

    }, [carregarDados]);

    // ==========================================
    // ATUALIZAÇÃO AUTOMÁTICA A CADA 10 SEGUNDOS
    // ==========================================

    useEffect(() => {

        if (!atualizacaoAutomatica) return;

        const intervalo = setInterval(() => {

            carregarDados();

        }, 10000);

        return () => clearInterval(intervalo);

    }, [carregarDados, atualizacaoAutomatica]);

    // ==========================================
    // DADOS RECEBIDOS DA API
    // ==========================================

    const ciclos = resumo?.graficosCiclos || [];

    const medicoes = resumo?.graficosMedicoes || [];

    const arquivos = resumo?.arquivos || [];

    const ultimoCiclo = ciclos.at(-1);

    const ultimaMedicao = medicoes.at(-1);

    // ==========================================
    // CONVERSÃO DE PRESSÃO
    // ==========================================

    const fator = unidadePressao === 'psi'
        ? 14.5038
        : 1;

    const fmtPressao = (valor) => {

        return Number(
            ((Number(valor) || 0) * fator).toFixed(
                unidadePressao === 'psi' ? 1 : 2
            )
        );

    };

    const limPressao = fmtPressao(
        CONFIG_PADRAO.pressaoCritica
    );

    // ==========================================
    // INDICADORES OPERACIONAIS
    // ==========================================

    const pressaoAtualBar =
        ultimaMedicao?.pressaoBar ??
        ultimaMedicao?.pressaoInternaBar ??
        0;

    const tempAtual =
        ultimaMedicao?.temperaturaC ?? 0;

    const tempoCicloAtual =
        ultimoCiclo?.tempoCicloMin ??
        ultimoCiclo?.duracaoMin ??
        0;

    const statusAtual =
        ultimoCiclo?.statusCiclo || 'Normal';

    const sobrePressao =
        pressaoAtualBar > CONFIG_PADRAO.pressaoCritica;

    const tempAcima =
        tempAtual > CONFIG_PADRAO.tempMaxima;

    const cicloAcima =
        tempoCicloAtual > CONFIG_PADRAO.tempoCicloMeta;

    const intertravado =
        CONFIG_PADRAO.travaObrigatoria &&
        (
            statusAtual === 'Intertravado' ||
            sobrePressao
        );

    // ==========================================
    // DADOS DO GRÁFICO DE PRESSÃO
    // ==========================================

    const dadosLinha = useMemo(() => {

        return medicoes.slice(-15).map((m, idx) => {

            const dataHora = m.ciclo?.dataHora;

            return {

                label: dataHora
                    ? String(dataHora).slice(11, 16)
                    : `#${m.idMedicao || idx + 1}`,

                pressao: fmtPressao(
                    m.pressaoBar ??
                    m.pressaoInternaBar ??
                    0
                ),

                vibracao: Number(m.vibracaoMmS) || 0,

                consumoDiv10: Number(
                    ((Number(m.consumoKwh) || 0) / 10).toFixed(2)
                )

            };

        });

    }, [medicoes, unidadePressao]);

    // ==========================================
    // STATUS DOS CICLOS
    // ==========================================

    const dadosStatus = useMemo(() => {

        const status = resumo?.ciclosPorStatus || {};

        return [

            {
                name: 'Normal',
                value: Number(status['Normal'] || 0)
            },

            {
                name: 'Alerta',
                value: Number(status['Alerta'] || 0)
            },

            {
                name: 'Intertravado',
                value: Number(status['Intertravado'] || 0)
            }

        ];

    }, [resumo]);

    // ==========================================
    // MODELOS DE PNEUS
    // ==========================================

    const dadosModelos = useMemo(() => {

        const modelos = resumo?.ciclosPorModelo || {};

        return Object.entries(modelos).map(([nome, quantidade]) => ({

            name: nome,

            value: Number(quantidade || 0)

        }));

    }, [resumo]);

    // ==========================================
    // DESEMPENHO POR TURNO
    // ==========================================

    const dadosTurnos = useMemo(() => {

        const turnos = ['Manhã', 'Tarde', 'Noite'];

        return turnos.map((tn) => {

            const ciclosDoTurno = ciclos.filter(
                c => c.turno?.toLowerCase() === tn.toLowerCase()
            );

            const medicoesDoTurno = medicoes.filter(
                m => m.ciclo?.turno?.toLowerCase() === tn.toLowerCase()
            );

            const mediaEfic = ciclosDoTurno.length

                ? Number((
                    ciclosDoTurno.reduce(
                        (acc, item) =>
                            acc + (Number(item.eficienciaPct) || 0),
                        0
                    ) / ciclosDoTurno.length
                ).toFixed(1))

                : 0;

            const mediaKwh = medicoesDoTurno.length

                ? Number((
                    medicoesDoTurno.reduce(
                        (acc, item) =>
                            acc + (Number(item.consumoKwh) || 0),
                        0
                    ) / medicoesDoTurno.length
                ).toFixed(1))

                : 0;

            return {

                turno: tn,

                eficiencia: mediaEfic,

                consumo: mediaKwh

            };

        });

    }, [ciclos, medicoes]);

    // ==========================================
    // ESTATÍSTICAS GERAIS
    // ==========================================

    const totalCiclos = Number(
        resumo?.totalCiclos ?? ciclos.length
    );

    const ciclosNormais = dadosStatus[0].value;

    const ciclosAlerta = dadosStatus[1].value;

    const ciclosIntertravados = dadosStatus[2].value;

    const eficienciaGeral = Number(
        resumo?.mediaEficiencia ?? 0
    );

    // ==========================================
    // ESTILOS
    // ==========================================

    const cardStyle = {

        backgroundColor: 'var(--bg-card)',

        padding: '1.5rem',

        borderRadius: '18px',

        border: '1px solid var(--border-subtle)',

        boxShadow: 'var(--shadow-card)'

    };

    const kpiCardStyle = (corBorda) => ({

        backgroundColor: 'var(--bg-card)',

        padding: '1.1rem 1.25rem',

        borderRadius: '14px',

        border: '1px solid var(--border-subtle)',

        borderLeft: `5px solid ${corBorda}`,

        boxShadow: 'var(--shadow-card)'

    });

    const btnStyle = (ativo) => ({

        padding: '8px 15px',

        borderRadius: '8px',

        border: '1px solid var(--accent-blue, #38bdf8)',

        backgroundColor: ativo
            ? 'var(--accent-blue, #38bdf8)'
            : 'transparent',

        color: ativo
            ? '#0f172a'
            : 'var(--text-primary)',

        fontWeight: '600',

        fontSize: '0.85rem',

        cursor: 'pointer',

        transition: '0.2s'

    });

    const tituloGrafico = {

        fontSize: '0.95rem',

        marginBottom: '1rem',

        color: 'var(--text-primary)'

    };

    const corTexto = 'var(--text-secondary)';

    // ==========================================
    // CARREGAMENTO INICIAL
    // ==========================================

    if (carregando && !resumo) {

        return (

            <div style={{
                padding: '2rem',
                color: corTexto
            }}>

                Carregando visão geral...

            </div>

        );

    }

    // ==========================================
    // INTERFACE
    // ==========================================

    return (

        <div className="dashboard-container">

            {/* CABEÇALHO */}

            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '2rem'
            }}>

                <div>

                    <h2 style={{
                        marginBottom: '5px'
                    }}>
                        Visão Geral de Operação
                    </h2>

                    <p style={{
                        color: corTexto,
                        fontSize: '0.9rem',
                        margin: 0
                    }}>

                        Último ciclo:

                        {' '}

                        <strong>
                            #{ultimoCiclo?.idCiclo || '--'}
                        </strong>

                        {' '}

                        ({ciclos.length} registros lidos)

                    </p>

                </div>

                {/* FILTROS E AÇÕES */}

                <div style={{
                    display: 'flex',
                    gap: '10px',
                    flexWrap: 'wrap',
                    alignItems: 'center'
                }}>

                    <select
                        value={filtroArquivo}
                        onChange={e => setFiltroArquivo(e.target.value)}
                    >

                        <option value="TODOS">
                            Todos os Arquivos (CSV)
                        </option>

                        {arquivos.map(arq => (

                            <option
                                key={arq.idArquivo}
                                value={String(arq.idArquivo)}
                            >

                                Arquivo: {arq.nomeArquivo}

                            </option>

                        ))}

                    </select>

                    <select
                        value={filtroTurno}
                        onChange={e => setFiltroTurno(e.target.value)}
                    >

                        <option value="TODOS">
                            Todos os Turnos
                        </option>

                        <option value="Manhã">
                            Turno: Manhã
                        </option>

                        <option value="Tarde">
                            Turno: Tarde
                        </option>

                        <option value="Noite">
                            Turno: Noite
                        </option>

                    </select>

                    <button
                        style={btnStyle(false)}
                        onClick={() => {

                            setUnidadePressao(
                                u => u === 'bar' ? 'psi' : 'bar'
                            );

                        }}
                    >

                        Unidade: {unidadePressao.toUpperCase()}

                    </button>

                    <button
                        style={btnStyle(false)}
                        onClick={() => setAtualizacaoAutomatica(prev => !prev)}
                    >

                        {atualizacaoAutomatica
                            ? '⏸ Parar automático'
                            : '▶ Iniciar automático'
                        }

                    </button>

                    <button
                        style={btnStyle(false)}
                        onClick={() => window.print()}
                    >

                        Exportar PDF

                    </button>

                </div>

            </div>

            {/* ERRO */}

            {erro && (

                <div style={{
                    padding: '12px',
                    marginBottom: '1rem',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(239,68,68,0.12)',
                    color: '#ef4444'
                }}>

                    {erro}

                    <button
                        style={{
                            marginLeft: '15px',
                            cursor: 'pointer'
                        }}
                        onClick={carregarDados}
                    >

                        Tentar novamente

                    </button>

                </div>

            )}

            {/* KPIs */}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                gap: '1.2rem',
                marginBottom: '2rem'
            }}>

                {/* TEMPERATURA */}

                <div style={kpiCardStyle(
                    tempAcima ? '#ef4444' : '#38bdf8'
                )}>

                    <span style={{
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        color: corTexto,
                        fontWeight: '600'
                    }}>

                        Temp. Molde (Máx. {CONFIG_PADRAO.tempMaxima}°C)

                    </span>

                    <h3 style={{
                        margin: '8px 0 0',
                        fontSize: '1.5rem',
                        color: tempAcima ? '#ef4444' : 'inherit'
                    }}>

                        {ultimaMedicao
                            ? `${Number(tempAtual).toFixed(1)} °C`
                            : '--'
                        }

                    </h3>

                    {tempAcima && (

                        <small style={{ color: '#ef4444' }}>
                            ⚠ Temperatura acima do limite
                        </small>

                    )}

                </div>

                {/* TEMPO DE CICLO */}

                <div style={kpiCardStyle(
                    cicloAcima ? '#f59e0b' : '#0ea5e9'
                )}>

                    <span style={{
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        color: corTexto,
                        fontWeight: '600'
                    }}>

                        Tempo de Ciclo (Meta: {CONFIG_PADRAO.tempoCicloMeta} min)

                    </span>

                    <h3 style={{
                        margin: '8px 0 0',
                        fontSize: '1.5rem',
                        color: cicloAcima ? '#f59e0b' : 'inherit'
                    }}>

                        {ultimoCiclo
                            ? `${tempoCicloAtual} min`
                            : '--'
                        }

                    </h3>

                    {cicloAcima && (

                        <small style={{ color: '#f59e0b' }}>
                            ⚠ Tempo acima da meta
                        </small>

                    )}

                </div>

                {/* INTERTRAVAMENTO */}

                <div style={kpiCardStyle(
                    intertravado ? '#ef4444' : '#22c55e'
                )}>

                    <span style={{
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        color: corTexto,
                        fontWeight: '600'
                    }}>

                        Intertravamento

                    </span>

                    <h3 style={{
                        margin: '8px 0 0',
                        fontSize: '1.35rem',
                        color: intertravado ? '#ef4444' : '#22c55e'
                    }}>

                        {intertravado
                            ? 'INTERTRAVADO'
                            : 'OPERACIONAL'
                        }

                    </h3>

                </div>

                {/* PRESSÃO */}

                <div style={kpiCardStyle(
                    sobrePressao ? '#ef4444' : '#22c55e'
                )}>

                    <span style={{
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        color: corTexto,
                        fontWeight: '600'
                    }}>

                        Pressão Interna ({unidadePressao})

                    </span>

                    <h3 style={{
                        margin: '8px 0 0',
                        fontSize: '1.5rem',
                        color: sobrePressao ? '#ef4444' : '#22c55e'
                    }}>

                        {ultimaMedicao
                            ? `${fmtPressao(pressaoAtualBar)} ${unidadePressao}`
                            : '--'
                        }

                    </h3>

                    <small style={{ color: corTexto }}>

                        Limite: {limPressao} {unidadePressao}

                    </small>

                </div>

            </div>

            {/* RESUMO DE PRODUÇÃO */}

            <div style={{
                ...cardStyle,
                marginBottom: '1.5rem'
            }}>

                <h3 style={{
                    fontSize: '1rem',
                    marginTop: 0,
                    marginBottom: '1.2rem'
                }}>

                    Resumo da Produção

                </h3>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '1.5rem'
                }}>

                    <div>

                        <span style={{
                            color: corTexto,
                            fontSize: '0.8rem'
                        }}>
                            Total de ciclos
                        </span>

                        <h2 style={{ margin: '5px 0' }}>
                            {totalCiclos}
                        </h2>

                    </div>

                    <div>

                        <span style={{
                            color: corTexto,
                            fontSize: '0.8rem'
                        }}>
                            Ciclos normais
                        </span>

                        <h2 style={{
                            margin: '5px 0',
                            color: '#22c55e'
                        }}>
                            {ciclosNormais}
                        </h2>

                    </div>

                    <div>

                        <span style={{
                            color: corTexto,
                            fontSize: '0.8rem'
                        }}>
                            Ciclos em alerta
                        </span>

                        <h2 style={{
                            margin: '5px 0',
                            color: '#f59e0b'
                        }}>
                            {ciclosAlerta}
                        </h2>

                    </div>

                    <div>

                        <span style={{
                            color: corTexto,
                            fontSize: '0.8rem'
                        }}>
                            Intertravados
                        </span>

                        <h2 style={{
                            margin: '5px 0',
                            color: '#ef4444'
                        }}>
                            {ciclosIntertravados}
                        </h2>

                    </div>

                    <div>

                        <span style={{
                            color: corTexto,
                            fontSize: '0.8rem'
                        }}>
                            Eficiência média
                        </span>

                        <h2 style={{
                            margin: '5px 0',
                            color: '#38bdf8'
                        }}>
                            {eficienciaGeral}%
                        </h2>

                    </div>

                </div>

            </div>

            {/* ANÁLISE DO PROCESSO */}

            <div style={{
                ...cardStyle,
                marginBottom: '1.5rem'
            }}>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    marginBottom: '1.5rem'
                }}>

                    <h3 style={{
                        fontSize: '1rem',
                        margin: 0
                    }}>

                        Análise de Processo

                    </h3>

                    <div style={{
                        display: 'flex',
                        gap: '8px'
                    }}>

                        <button
                            style={btnStyle(aba === 'pressao')}
                            onClick={() => setAba('pressao')}
                        >
                            Pressão
                        </button>

                        <button
                            style={btnStyle(aba === 'metas')}
                            onClick={() => setAba('metas')}
                        >
                            Distribuição e Metas
                        </button>

                    </div>

                </div>

                {/* ABA PRESSÃO */}

                {aba === 'pressao' && (

                    <div>

                        <h4 style={tituloGrafico}>
                            Monitoramento de Pressão Interna
                        </h4>

                        <div style={{
                            width: '100%',
                            height: '340px',
                            minWidth: 0
                        }}>

                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                            >

                                <LineChart data={dadosLinha}>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="var(--border-subtle)"
                                    />

                                    <XAxis
                                        dataKey="label"
                                        stroke={corTexto}
                                    />

                                    <YAxis
                                        stroke={corTexto}
                                        domain={[0, 'auto']}
                                    />

                                    <Tooltip />

                                    <Legend />

                                    <ReferenceLine
                                        y={limPressao}
                                        stroke="#ef4444"
                                        strokeDasharray="6 4"
                                        label={{
                                            value: 'Pressão crítica',
                                            fill: '#ef4444'
                                        }}
                                    />

                                    <Line
                                        type="monotone"
                                        dataKey="pressao"
                                        name={`Pressão (${unidadePressao})`}
                                        stroke="#38bdf8"
                                        strokeWidth={3}
                                        dot={{ r: 3 }}
                                        activeDot={{ r: 6 }}
                                        isAnimationActive={true}
                                        animationBegin={0}
                                        animationDuration={1200}
                                        animationEasing="ease-in-out"
                                    />

                                </LineChart>

                            </ResponsiveContainer>

                        </div>

                    </div>

                )}

                {/* ABA METAS */}

                {aba === 'metas' && (

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                        gap: '1.5rem',
                        width: '100%'
                    }}>

                        {/* STATUS DOS CICLOS */}

                        <div style={{
                            minWidth: 0,
                            overflow: 'hidden'
                        }}>

                            <h4 style={{
                                textAlign: 'center',
                                fontSize: '0.9rem',
                                color: corTexto
                            }}>

                                Distribuição por Status

                            </h4>

                            <div style={{
                                width: '100%',
                                height: '280px',
                                minWidth: 0
                            }}>

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <PieChart>

                                        <Pie
                                            data={dadosStatus}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="45%"
                                            outerRadius={85}
                                            label
                                            isAnimationActive={true}
                                            animationBegin={0}
                                            animationDuration={1200}
                                            animationEasing="ease-in-out"
                                        >

                                            {dadosStatus.map((item, index) => (

                                                <Cell
                                                    key={item.name}
                                                    fill={CORES_STATUS[index % CORES_STATUS.length]}
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            </div>

                        </div>

                        {/* MODELOS DE PNEUS */}

                        <div style={{
                            minWidth: 0,
                            overflow: 'hidden'
                        }}>

                            <h4 style={{
                                textAlign: 'center',
                                fontSize: '0.9rem',
                                color: corTexto
                            }}>

                                Produção por Modelo de Pneu

                            </h4>

                            <div style={{
                                width: '100%',
                                height: '280px',
                                minWidth: 0
                            }}>

                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >

                                    <PieChart>

                                        <Pie
                                            data={dadosModelos}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="45%"
                                            outerRadius={85}
                                            label
                                            isAnimationActive={true}
                                            animationBegin={0}
                                            animationDuration={1200}
                                            animationEasing="ease-in-out"
                                        >

                                            {dadosModelos.map((item, index) => (

                                                <Cell
                                                    key={item.name}
                                                    fill={
                                                        CORES_MODELOS[
                                                            index % CORES_MODELOS.length
                                                        ]
                                                    }
                                                />

                                            ))}

                                        </Pie>

                                        <Tooltip />

                                        <Legend />

                                    </PieChart>

                                </ResponsiveContainer>

                            </div>

                        </div>

                    </div>

                )}

            </div>

            {/* SAÚDE DA MÁQUINA E DESEMPENHO POR TURNO */}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
                gap: '1.5rem',
                marginBottom: '1.5rem',
                width: '100%',
                alignItems: 'stretch'
            }}>

                {/* SAÚDE DA MÁQUINA */}

                <div style={{
                    ...cardStyle,
                    minWidth: 0,
                    width: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    position: 'relative'
                }}>

                    <h3 style={{
                        ...tituloGrafico,
                        marginTop: 0
                    }}>
                        Saúde da Máquina
                    </h3>

                    <p style={{
                        color: corTexto,
                        fontSize: '0.8rem'
                    }}>
                        Vibração vs Consumo
                    </p>

                    <div style={{
                        width: '100%',
                        height: 300,
                        minWidth: 0,
                        position: 'relative'
                    }}>

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <LineChart
                                data={dadosLinha}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: 0,
                                    bottom: 10
                                }}
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="var(--border-subtle)"
                                />

                                <XAxis
                                    dataKey="label"
                                    stroke={corTexto}
                                />

                                <YAxis
                                    yAxisId="left"
                                    stroke="#38bdf8"
                                />

                                <YAxis
                                    yAxisId="right"
                                    orientation="right"
                                    stroke="#a855f7"
                                />

                                <Tooltip />

                                <Legend />

                                <Line
                                    yAxisId="left"
                                    type="monotone"
                                    dataKey="vibracao"
                                    name="Vibração (mm/s)"
                                    stroke="#38bdf8"
                                    strokeWidth={2}
                                    dot={false}
                                    isAnimationActive={false}
                                />

                                <Line
                                    yAxisId="right"
                                    type="monotone"
                                    dataKey="consumoDiv10"
                                    name="Consumo / 10"
                                    stroke="#a855f7"
                                    strokeWidth={2}
                                    dot={false}
                                    isAnimationActive={false}
                                />

                            </LineChart>

                        </ResponsiveContainer>

                    </div>

                </div>

                {/* DESEMPENHO POR TURNO */}

                <div style={{
                    ...cardStyle,
                    minWidth: 0,
                    width: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    position: 'relative'
                }}>

                    <h3 style={{
                        ...tituloGrafico,
                        marginTop: 0
                    }}>
                        Média por Turno
                    </h3>

                    <p style={{
                        color: corTexto,
                        fontSize: '0.8rem'
                    }}>
                        Eficiência vs Consumo
                    </p>

                    <div style={{
                        width: '100%',
                        height: 300,
                        minWidth: 0,
                        position: 'relative'
                    }}>

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <BarChart
                                data={dadosTurnos}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: 0,
                                    bottom: 10
                                }}
                                barCategoryGap="25%"
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="var(--border-subtle)"
                                />

                                <XAxis
                                    dataKey="turno"
                                    stroke={corTexto}
                                />

                                <YAxis
                                    stroke={corTexto}
                                    domain={[0, 'auto']}
                                />

                                <Tooltip />

                                <Legend />

                                <Bar
                                    dataKey="eficiencia"
                                    name="Eficiência (%)"
                                    fill="#38bdf8"
                                    radius={[6, 6, 0, 0]}
                                    isAnimationActive={false}
                                />

                                <Bar
                                    dataKey="consumo"
                                    name="Consumo Médio (kWh)"
                                    fill="#6366f1"
                                    radius={[6, 6, 0, 0]}
                                    isAnimationActive={false}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    </div>

                </div>

            </div>

            {/* RODAPÉ */}

            <div style={{
                ...cardStyle,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px'
            }}>

                <div>

                    <strong style={{
                        fontSize: '0.9rem'
                    }}>
                        Monitoramento Operacional
                    </strong>

                    <p style={{
                        color: corTexto,
                        fontSize: '0.8rem',
                        marginBottom: 0
                    }}>
                        Dados carregados diretamente do sistema.
                    </p>

                </div>

                <span style={{
                    color: corTexto,
                    fontSize: '0.8rem'
                }}>

                    Total de medições: {resumo?.totalMedicoes ?? medicoes.length}

                </span>

            </div>

        </div>

    );

}

export default Dashboard;
