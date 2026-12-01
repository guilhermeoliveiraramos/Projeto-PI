import csvBruto from './dados_pneus.csv?raw';

export function obterDadosTratados() {
  const linhas = csvBruto.trim().split(/\r?\n/);
  const cabecalhos = linhas[0].split(',').map((h) => h.trim());

  const mapaModelos = {
    pneu_passeio: 'Pneu_Passeio',
    pneu_carga: 'Pneu_Carga',
    pneu_utilitario: 'Pneu_Utilitario',
    pneu_suv: 'Pneu_SUV'
  };

  return linhas
    .slice(1)
    .map((linha) => {
      const colunas = linha.split(',');
      const registro = {};
      cabecalhos.forEach((col, i) => {
        registro[col] = (colunas[i] || '').trim();
      });

      const modeloRaw = registro.modelo_pneu || '';
      const statusRaw = registro.status_ciclo || '';

      return {
        ...registro,
        id_registro: Number(registro.id_registro),
        modelo_pneu: mapaModelos[modeloRaw.toLowerCase()] || modeloRaw,
        status_ciclo: statusRaw.charAt(0).toUpperCase() + statusRaw.slice(1).toLowerCase(),
        temperatura_molde_c: Number(registro.temperatura_molde_c),
        pressao_interna_bar: Number(registro.pressao_interna_bar),
        tempo_ciclo_min: Number(registro.tempo_ciclo_min),
        vibracao_mm_s: Number(registro.vibracao_mm_s),
        consumo_kwh: Number(registro.consumo_kwh),
        cura_pct: Number(registro.cura_pct),
        eficiencia_ciclo_pct: Number(registro.eficiencia_ciclo_pct)
      };
    })
    .filter((item) => !Number.isNaN(item.id_registro));
}
