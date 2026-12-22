
import { useState, useEffect } from 'react';
import api from '../services/api';

export function Automacao() {
    const [ativa, setAtiva] = useState(false);
    const [carregando, setCarregando] = useState(false);
    const [mensagem, setMensagem] = useState('');
    const [erro, setErro] = useState('');

    // Consultar status da automação
    async function buscarStatus() {
        try {
            const resposta = await api.get('/automacao/status');
            setAtiva(resposta.data.ativa);
            setErro('');
        } catch (error) {
            setErro('Não foi possível consultar a automação.');
        }
    }

    // Consultar status ao abrir e atualizar periodicamente.
    useEffect(() => {
        buscarStatus();

        const intervalo = setInterval(buscarStatus, 3000);

        return () => clearInterval(intervalo);
    }, []);

    // Iniciar automação
    async function iniciar() {
        setCarregando(true);
        setMensagem('');
        setErro('');

        try {
            const resposta = await api.post('/automacao/iniciar');

            setAtiva(resposta.data.ativa);
            setMensagem(resposta.data.mensagem);
        } catch (error) {
            setErro(
                error.response?.data?.mensagem ||
                'Erro ao iniciar a automação.'
            );
        } finally {
            setCarregando(false);
        }
    }

    // Parar automação
    async function parar() {
        setCarregando(true);
        setMensagem('');
        setErro('');

        try {
            const resposta = await api.post('/automacao/parar');

            setAtiva(resposta.data.ativa);
            setMensagem(resposta.data.mensagem);
        } catch (error) {
            setErro(
                error.response?.data?.mensagem ||
                'Erro ao parar a automação.'
            );
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div style={styles.container}>
            <div style={styles.cabecalho}>
                <div>
                    <h2 style={styles.titulo}>
                        Controle de Automação
                    </h2>

                    <p style={styles.descricao}>
                        Gerenciamento da geração automática de dados.
                    </p>
                </div>

                <div
                    style={{
                        ...styles.status,
                        background: ativa ? '#dcfce7' : '#fee2e2',
                        color: ativa ? '#15803d' : '#b91c1c'
                    }}
                >
                    <span
                        style={{
                            ...styles.indicador,
                            background: ativa ? '#22c55e' : '#ef4444'
                        }}
                    />

                    {ativa ? 'EM EXECUÇÃO' : 'DESLIGADA'}
                </div>
            </div>

            <div style={styles.botoes}>
                <button
                    onClick={iniciar}
                    disabled={ativa || carregando}
                    style={{
                        ...styles.botao,
                        background: ativa ? '#86efac' : '#16a34a',
                        cursor: ativa || carregando
                            ? 'not-allowed'
                            : 'pointer',
                        opacity: ativa || carregando ? 0.7 : 1
                    }}
                >
                    ▶ {carregando ? 'Aguarde...' : 'Iniciar automação'}
                </button>

                <button
                    onClick={parar}
                    disabled={!ativa || carregando}
                    style={{
                        ...styles.botao,
                        background: !ativa ? '#fca5a5' : '#dc2626',
                        cursor: !ativa || carregando
                            ? 'not-allowed'
                            : 'pointer',
                        opacity: !ativa || carregando ? 0.7 : 1
                    }}
                >
                    ■ {carregando ? 'Aguarde...' : 'Parar automação'}
                </button>
            </div>

            {mensagem && (
                <p style={styles.sucesso}>
                    {mensagem}
                </p>
            )}

            {erro && (
                <p style={styles.erro}>
                    {erro}
                </p>
            )}

            <p style={styles.rodape}>
                {ativa
                    ? 'A API está gerando e salvando dados no banco a cada 5 segundos.'
                    : 'A geração automática de dados está pausada.'}
            </p>
        </div>
    );
}

const styles = {
    container: {
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '14px',
        padding: '24px',
        width: '100%',
        boxSizing: 'border-box',
        color: '#111827'
    },

    cabecalho: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap',
        marginBottom: '24px'
    },

    titulo: {
        fontSize: '21px',
        margin: 0,
        fontWeight: 700
    },

    descricao: {
        color: '#6b7280',
        fontSize: '14px',
        marginBottom: 0
    },

    status: {
        padding: '9px 14px',
        borderRadius: '30px',
        fontSize: '12px',
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    },

    indicador: {
        width: '9px',
        height: '9px',
        borderRadius: '50%'
    },

    botoes: {
        display: 'flex',
        gap: '12px',
        flexWrap: 'wrap'
    },

    botao: {
        border: 'none',
        borderRadius: '9px',
        padding: '13px 20px',
        color: '#ffffff',
        fontSize: '14px',
        fontWeight: 600,
        transition: '0.2s'
    },

    sucesso: {
        color: '#15803d',
        background: '#dcfce7',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '13px'
    },

    erro: {
        color: '#b91c1c',
        background: '#fee2e2',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '13px'
    },

    rodape: {
        color: '#6b7280',
        fontSize: '13px',
        marginTop: '20px',
        marginBottom: 0
    }
};
