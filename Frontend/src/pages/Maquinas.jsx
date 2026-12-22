
import { useState, useEffect, useCallback } from 'react';
import {
    Factory,
    RefreshCw,
    Search,
    CheckCircle2,
    AlertCircle,
    Power,
    Cpu
} from 'lucide-react';

import api from '../services/api';

export function Maquinas() {
    const [maquinas, setMaquinas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');
    const [busca, setBusca] = useState('');

    const carregarMaquinas = useCallback(async () => {
        try {
            setCarregando(true);
            setErro('');

            const resposta = await api.get('/maquinas');

            if (Array.isArray(resposta.data)) {
                setMaquinas(resposta.data);
            } else {
                setMaquinas([]);
                setErro('A API retornou um formato inesperado.');
            }

        } catch (error) {
            console.error('Erro ao carregar máquinas:', error);

            setErro(
                error.response?.data?.message ||
                'Não foi possível carregar as máquinas. Verifique se o backend está funcionando.'
            );
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        carregarMaquinas();
    }, [carregarMaquinas]);

    const maquinasFiltradas = maquinas.filter(maquina =>
        (maquina.nomeMaquina || '')
            .toLowerCase()
            .includes(busca.toLowerCase()) ||
        (maquina.status || '')
            .toLowerCase()
            .includes(busca.toLowerCase())
    );

    const totalMaquinas = maquinas.length;

    const maquinasAtivas = maquinas.filter(maquina =>
        (maquina.status || '').toUpperCase() === 'ATIVA'
    ).length;

    const maquinasInativas = maquinas.filter(maquina =>
        (maquina.status || '').toUpperCase() === 'INATIVA'
    ).length;

    const cardStyle = {
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '16px',
        padding: '1.25rem',
        boxShadow: 'var(--shadow-card)'
    };

    const botaoStyle = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '10px 16px',
        borderRadius: '9px',
        border: 'none',
        background: '#0284c7',
        color: '#fff',
        fontWeight: '600',
        cursor: 'pointer'
    };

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
                        Gerenciamento de Máquinas
                    </h2>

                    <p style={{
                        color: 'var(--text-secondary)',
                        fontSize: '0.88rem',
                        margin: 0
                    }}>
                        Consulte e acompanhe as máquinas cadastradas no sistema.
                    </p>
                </div>

                <button
                    onClick={carregarMaquinas}
                    disabled={carregando}
                    style={botaoStyle}
                >
                    <RefreshCw size={17} />
                    Atualizar
                </button>
            </header>

            {/* ERRO */}
            {erro && (
                <div style={{
                    ...cardStyle,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '1.5rem',
                    color: '#ef4444'
                }}>
                    <AlertCircle size={22} />
                    <span>{erro}</span>
                </div>
            )}

            {/* INDICADORES */}
            <section style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                marginBottom: '1.8rem'
            }}>
                <div style={cardStyle}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <span style={{ color: 'var(--text-secondary)' }}>
                            Total de máquinas
                        </span>
                        <Factory color="#0284c7" size={25} />
                    </div>

                    <h2 style={{ margin: '15px 0 0', fontSize: '2rem' }}>
                        {carregando ? '...' : totalMaquinas}
                    </h2>
                </div>

                <div style={cardStyle}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <span style={{ color: 'var(--text-secondary)' }}>
                            Máquinas ativas
                        </span>
                        <CheckCircle2 color="#16a34a" size={25} />
                    </div>

                    <h2 style={{
                        margin: '15px 0 0',
                        fontSize: '2rem',
                        color: '#16a34a'
                    }}>
                        {carregando ? '...' : maquinasAtivas}
                    </h2>
                </div>

                <div style={cardStyle}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <span style={{ color: 'var(--text-secondary)' }}>
                            Máquinas inativas
                        </span>
                        <Power color="#dc2626" size={25} />
                    </div>

                    <h2 style={{
                        margin: '15px 0 0',
                        fontSize: '2rem',
                        color: '#dc2626'
                    }}>
                        {carregando ? '...' : maquinasInativas}
                    </h2>
                </div>
            </section>

            {/* LISTAGEM */}
            <section style={cardStyle}>

                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    marginBottom: '1.5rem'
                }}>
                    <div>
                        <h3 style={{ margin: '0 0 5px' }}>
                            Máquinas cadastradas
                        </h3>

                        <span style={{
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)'
                        }}>
                            Dados obtidos diretamente do banco de dados.
                        </span>
                    </div>

                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '9px 12px',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '9px',
                        minWidth: '220px'
                    }}>
                        <Search size={17} color="var(--text-secondary)" />

                        <input
                            type="text"
                            placeholder="Buscar máquina..."
                            value={busca}
                            onChange={e => setBusca(e.target.value)}
                            style={{
                                border: 'none',
                                outline: 'none',
                                background: 'transparent',
                                color: 'var(--text-primary)',
                                width: '100%'
                            }}
                        />
                    </div>
                </div>

                {carregando ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '3rem',
                        color: 'var(--text-secondary)'
                    }}>
                        <RefreshCw
                            size={25}
                            style={{ marginBottom: '10px' }}
                        />
                        <p>Carregando máquinas...</p>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            textAlign: 'left'
                        }}>
                            <thead>
                                <tr style={{
                                    borderBottom: '1px solid var(--border-subtle)'
                                }}>
                                    <th style={{ padding: '14px' }}>ID</th>
                                    <th style={{ padding: '14px' }}>Máquina</th>
                                    <th style={{ padding: '14px' }}>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {maquinasFiltradas.map(maquina => {
                                    const ativa =
                                        (maquina.status || '').toUpperCase() === 'ATIVA';

                                    return (
                                        <tr
                                            key={maquina.idMaquina}
                                            style={{
                                                borderBottom: '1px solid var(--border-subtle)'
                                            }}
                                        >
                                            <td style={{ padding: '16px 14px' }}>
                                                #{maquina.idMaquina}
                                            </td>

                                            <td style={{ padding: '16px 14px' }}>
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '10px'
                                                }}>
                                                    <Cpu
                                                        size={19}
                                                        color="#0284c7"
                                                    />
                                                    <strong>
                                                        {maquina.nomeMaquina}
                                                    </strong>
                                                </div>
                                            </td>

                                            <td style={{ padding: '16px 14px' }}>
                                                <span style={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    padding: '6px 11px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.78rem',
                                                    fontWeight: '700',
                                                    background: ativa
                                                        ? 'rgba(22,163,74,0.12)'
                                                        : 'rgba(220,38,38,0.12)',
                                                    color: ativa
                                                        ? '#16a34a'
                                                        : '#dc2626'
                                                }}>
                                                    <span style={{
                                                        width: '7px',
                                                        height: '7px',
                                                        borderRadius: '50%',
                                                        background: 'currentColor'
                                                    }} />

                                                    {maquina.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}

                                {maquinasFiltradas.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan="3"
                                            style={{
                                                textAlign: 'center',
                                                padding: '2.5rem',
                                                color: 'var(--text-secondary)'
                                            }}
                                        >
                                            {maquinas.length === 0
                                                ? 'Nenhuma máquina cadastrada.'
                                                : 'Nenhuma máquina encontrada na busca.'
                                            }
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <p style={{
                textAlign: 'right',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
                marginTop: '1rem'
            }}>
                Total de registros: {totalMaquinas}
            </p>

        </div>
    );
}

export default Maquinas;
    