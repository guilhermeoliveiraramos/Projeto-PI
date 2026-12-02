
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid
} from 'recharts';

import api from '../services/api';
import { StatCard } from '../components/StatCard';

export function Home() {
    const [resumo, setResumo] = useState(null);

    const [filtroArquivo, setFiltroArquivo] = useState('TODOS');
    const [filtroTurno, setFiltroTurno] = useState('TODOS');

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    const [metrica, setMetrica] = useState('kWh');
    const [tentativa, setTentativa] = useState(0);

    // ==========================================
    // CARREGAMENTO DOS DADOS
    // ==========================================

    useEffect(() => {
        let ativo = true;

        async function carregarResumo() {
            setCarregando(true);
            setErro('');

            try {
                const resposta = await api.get('/dashboard/resumo', {
                    params: {
                        arquivoId: filtroArquivo,
                        turno: filtroTurno
                    }
                });

                if (ativo) {
                    setResumo(resposta.data);
                }
            } catch (erroApi) {
                console.error('Erro ao carregar resumo:', erroApi);

                if (ativo) {
                    setErro(
                        'Não foi possível carregar os dados da operação.'
                    );
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        carregarResumo();

        return () => {
            ativo = false;
        };
    }, [filtroArquivo, filtroTurno, tentativa]);

    // ==========================================
    // DADOS DO DASHBOARD
    // ==========================================

    const graficosCiclos = resumo?.graficosCiclos || [];
    const arquivos = resumo?.arquivos || [];

    const ciclosRecentes = [...graficosCiclos]
        .slice(-3)
        .reverse();

    // ==========================================
    // HISTÓRICO DAS MEDIÇÕES
    // ==========================================

    const historicoTrajeto =
        resumo?.graficosMedicoes ||
        resumo?.medicoes ||
        resumo?.historicoTrajeto ||
        [];

    // Localiza o valor conforme os campos retornados pela API.
    const obterValor = (item, campos) => {
        for (const campo of campos) {
            if (
                item?.[campo] !== undefined &&
                item?.[campo] !== null
            ) {
                const valor = Number(item[campo]);

                if (Number.isFinite(valor)) {
                    return valor;
                }
            }
        }

        return null;
    };

    // Prepara os dados para o gráfico.
    const dadosOriginais = Array.isArray(historicoTrajeto)
        ? historicoTrajeto
            .map((item, index) => ({
                ponto:
                    item.ponto ||
                    item.local ||
                    item.nomePonto ||
                    item.etapa ||
                    item.localizacao ||
                    `Ponto ${index + 1}`,

                valor: metrica === 'kWh'
                    ? obterValor(item, [
                        'consumoKwh',
                        'consumoKWh',
                        'kwh',
                        'valorKwh',
                        'consumo'
                    ])
                    : obterValor(item, [
                        'temperatura',
                        'temperaturaC',
                        'temperaturaMedia',
                        'valorTemperatura'
                    ])
            }))
            .filter(item => item.valor !== null)
        : [];

    // ==========================================
    // ESTILOS
    // ==========================================

    const cardStyle = {
        backgroundColor: 'var(--bg-card)',
        padding: '1.25rem',
        borderRadius: '16px',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-card)'
    };

    const secaoTitulo = {
        fontSize: '1rem',
        fontWeight: '700',
        margin: '0 0 1rem',
        color: 'var(--text-primary)'
    };

    const linkStyle = {
        color: 'var(--accent-blue)',
        textDecoration: 'none',
        fontWeight: '600',
        fontSize: '0.85rem'
    };

    const botaoMetrica = selecionado => ({
        padding: '9px 18px',
        borderRadius: '22px',
        border: '1px solid #0284c7',
        background: selecionado
            ? '#0284c7'
            : 'transparent',
        color: selecionado
            ? '#ffffff'
            : 'var(--text-primary)',
        cursor: 'pointer',
        fontWeight: '600',
        fontSize: '0.82rem',
        transition: 'all 0.2s ease'
    });

    // ==========================================
    // CARREGAMENTO INICIAL
    // ==========================================

    if (carregando && !resumo) {
        return (
            <div style={{
                padding: '2rem',
                color: 'var(--text-secondary)'
            }}>
                Carregando visão geral...
            </div>
        );
    }

    // ==========================================
    // TELA PRINCIPAL
    // ==========================================

    return (
        <div className="home-container">

            {/* CABEÇALHO */}
            <header style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.8rem'
            }}>
                <div>
                    <h2 style={{ margin: '0 0 5px' }}>
                        Visão Geral
                    </h2>

                    <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.88rem',
                        margin: 0
                    }}>
                        Resumo da operação e desempenho da produção.
                    </p>
                </div>

                <div style={{
                    display: 'flex',
                    gap: '8px',
                    flexWrap: 'wrap'
                }}>
                    <select
                        value={filtroArquivo}
                        onChange={e => setFiltroArquivo(e.target.value)}
                    >
                        <option value="TODOS">
                            Todos os arquivos
                        </option>

                        {arquivos.map(arq => (
                            <option
                                key={arq.idArquivo}
                                value={String(arq.idArquivo)}
                            >
                                {arq.nomeArquivo}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filtroTurno}
                        onChange={e => setFiltroTurno(e.target.value)}
                    >
                        <option value="TODOS">
                            Todos os turnos
                        </option>

                        <option value="Manhã">Manhã</option>
                        <option value="Tarde">Tarde</option>
                        <option value="Noite">Noite</option>
                    </select>
                </div>
            </header>

            {/* MENSAGEM DE ERRO */}
            {erro && (
                <div style={{
                    ...cardStyle,
                    marginBottom: '1.5rem',
                    color: '#ef4444'
                }}>
                    {erro}

                    <button
                        onClick={() => setTentativa(valor => valor + 1)}
                        style={{
                            marginLeft: '12px',
                            cursor: 'pointer'
                        }}
                    >
                        Tentar novamente
                    </button>
                </div>
            )}

            {/* INDICADORES PRINCIPAIS */}
            <section style={{ marginBottom: '1.8rem' }}>
                <h3 style={secaoTitulo}>
                    Indicadores principais
                </h3>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                    gap: '1rem'
                }}>
                    <StatCard
                        titulo="Ciclos Analisados"
                        valor={resumo?.totalCiclos || 0}
                        subtexto={`Eficiência média: ${resumo?.mediaEficiencia || 0}%`}
                        cor="#16a34a"
                        destino="/ciclos"
                    />

                    <StatCard
                        titulo="Temperatura Média"
                        valor={`${resumo?.mediaTemperatura || 0} °C`}
                        subtexto={`${resumo?.totalMedicoes || 0} medições`}
                        cor="#dc2626"
                        destino="/medicoes"
                    />

                    <StatCard
                        titulo="Consumo Energético"
                        valor={`${resumo?.totalConsumoKwh || 0} kWh`}
                        subtexto="Consumo total registrado"
                        cor="#d97706"
                        destino="/medicoes"
                    />

                    <StatCard
                        titulo="Pneus em Estoque"
                        valor={resumo?.totalEstoquePneus || 0}
                        subtexto={`${resumo?.totalModelosPneus || 0} modelos`}
                        cor="#0284c7"
                        destino="/pneus"
                    />
                </div>
            </section>

            {/* GRÁFICO DE ANÁLISE DE PROCESSO */}
            <section style={{
                ...cardStyle,
                marginBottom: '1.8rem'
            }}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '1.5rem'
                }}>
                    <div>
                        <h3 style={{
                            ...secaoTitulo,
                            marginBottom: '5px'
                        }}>
                            Análise de Processo
                        </h3>

                        <span style={{
                            color: 'var(--text-secondary)',
                            fontSize: '0.82rem'
                        }}>
                            Monitoramento do trajeto e das medições
                        </span>
                    </div>

                    {/* ALTERNÂNCIA DE MÉTRICAS */}
                    <div style={{
                        display: 'flex',
                        gap: '8px',
                        flexWrap: 'wrap'
                    }}>
                        <button
                            onClick={() => setMetrica('kWh')}
                            style={botaoMetrica(metrica === 'kWh')}
                        >
                            Consumo (kWh)
                        </button>

                        <button
                            onClick={() => setMetrica('°C')}
                            style={botaoMetrica(metrica === '°C')}
                        >
                            Temperatura (°C)
                        </button>
                    </div>
                </div>

                {/* GRÁFICO COM SOMBRA INFERIOR */}
                {dadosOriginais.length > 0 ? (
                    <ResponsiveContainer
                        width="100%"
                        height={320}
                    >
                        <AreaChart
                            data={dadosOriginais}
                            margin={{
                                top: 10,
                                right: 15,
                                left: 0,
                                bottom: 5
                            }}
                        >
                            <defs>
                                <linearGradient
                                    id="corAreaGrafico"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#29b6f6"
                                        stopOpacity={0.35}
                                    />

                                    <stop
                                        offset="95%"
                                        stopColor="#29b6f6"
                                        stopOpacity={0.02}
                                    />
                                </linearGradient>
                            </defs>

                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="rgba(148,163,184,0.35)"
                            />

                            <XAxis
                                dataKey="ponto"
                                stroke="var(--text-secondary)"
                                tick={{ fontSize: 11 }}
                            />

                            <YAxis
                                stroke="var(--text-secondary)"
                                tick={{ fontSize: 11 }}
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'var(--bg-card)',
                                    border: '1px solid var(--border-subtle)',
                                    borderRadius: '8px'
                                }}
                                labelFormatter={label =>
                                    `Ponto: ${label}`
                                }
                                formatter={valor => [
                                    `${Number(valor).toFixed(2)} ${metrica}`,
                                    metrica === 'kWh'
                                        ? 'Consumo'
                                        : 'Temperatura'
                                ]}
                            />

                            <Area
                                type="monotone"
                                dataKey="valor"
                                stroke="#29b6f6"
                                strokeWidth={2.8}
                                fill="url(#corAreaGrafico)"
                                dot={{
                                    r: 3.5,
                                    fill: 'var(--bg-card)',
                                    stroke: '#29b6f6',
                                    strokeWidth: 2
                                }}
                                activeDot={{
                                    r: 6,
                                    fill: '#29b6f6',
                                    stroke: 'var(--bg-card)',
                                    strokeWidth: 2
                                }}
                                isAnimationActive={true}
                                animationDuration={1200}
                                animationEasing="ease-in-out"
                                connectNulls={false}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div style={{
                        height: '260px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                        color: 'var(--text-secondary)',
                        padding: '1rem'
                    }}>
                        Nenhum dado disponível para {metrica}.
                        Verifique o histórico retornado pela API.
                    </div>
                )}

                <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    marginTop: '10px'
                }}>
                    <Link to="/medicoes" style={linkStyle}>
                        Ver medições →
                    </Link>
                </div>
            </section>

            {/* ATIVIDADE RECENTE */}
            <section style={cardStyle}>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '1rem'
                }}>
                    <div>
                        <h3 style={{
                            ...secaoTitulo,
                            marginBottom: '4px'
                        }}>
                            Atividade recente
                        </h3>

                        <span style={{
                            color: 'var(--text-secondary)',
                            fontSize: '0.8rem'
                        }}>
                            Últimos três ciclos registrados
                        </span>
                    </div>

                    <Link to="/ciclos" style={linkStyle}>
                        Ver todos →
                    </Link>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%' }}>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Pneu</th>
                                <th>Turno</th>
                                <th>Status</th>
                                <th>Eficiência</th>
                            </tr>
                        </thead>

                        <tbody>
                            {ciclosRecentes.map(ciclo => (
                                <tr key={ciclo.idCiclo}>
                                    <td>
                                        #{ciclo.idCiclo}
                                    </td>

                                    <td>
                                        {ciclo.pneu?.modeloPneu ||
                                         ciclo.modeloPneu || '-'}
                                    </td>

                                    <td>
                                        {ciclo.turno || '-'}
                                    </td>

                                    <td>
                                        {ciclo.statusCiclo || '-'}
                                    </td>

                                    <td>
                                        <strong>
                                            {ciclo.eficienciaPct ?? 0}%
                                        </strong>
                                    </td>
                                </tr>
                            ))}

                            {ciclosRecentes.length === 0 && (
                                <tr>
                                    <td
                                        colSpan="5"
                                        style={{
                                            textAlign: 'center',
                                            padding: '1.5rem',
                                            color: 'var(--text-secondary)'
                                        }}
                                    >
                                        Nenhum registro encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* RODAPÉ */}
            <p style={{
                textAlign: 'right',
                color: 'var(--text-secondary)',
                fontSize: '0.75rem',
                marginTop: '1rem'
            }}>
                {carregando
                    ? 'Atualizando informações...'
                    : 'Dados apresentados conforme os filtros selecionados.'}
            </p>

        </div>
    );
}

export default Home;
