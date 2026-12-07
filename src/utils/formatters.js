const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const formatadorHora = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
});

const formatadorDataCurta = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const formatadorDataCompleta = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

/**
 * Formata valores numéricos em moeda brasileira (BRL).
 */
export function formatarMoeda(valor) {
  return formatadorMoeda.format(Number(valor || 0));
}

/**
 * Formata uma data ISO para horário HH:mm.
 */
export function formatarHora(dataIso) {
  if (!dataIso) return '--:--';
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '--:--';
  return formatadorHora.format(data);
}

/**
 * Formata uma string de data (YYYY-MM-DD ou ISO) para dd/MM/yyyy.
 */
export function formatarDataCurta(valor) {
  if (!valor) return '';
  // Evita deslocamento de fuso quando vem no formato date puro YYYY-MM-DD
  const data = /^\d{4}-\d{2}-\d{2}$/.test(valor)
    ? new Date(`${valor}T12:00:00`)
    : new Date(valor);
  if (Number.isNaN(data.getTime())) return '';
  return formatadorDataCurta.format(data);
}

/**
 * Formata uma data para exibição por extenso com primeira letra maiúscula.
 */
export function formatarDataCompleta(data = new Date()) {
  const texto = formatadorDataCompleta.format(data);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/**
 * Retorna os limites ISO (início e fim) do dia local informado.
 */
export function obterIntervaloDiaLocal(referencia = new Date()) {
  const inicio = new Date(referencia);
  inicio.setHours(0, 0, 0, 0);

  const fim = new Date(referencia);
  fim.setHours(23, 59, 59, 999);

  return {
    inicioIso: inicio.toISOString(),
    fimIso: fim.toISOString(),
  };
}

/**
 * Retorna a data local atual no formato YYYY-MM-DD para inputs HTML.
 */
export function obterHojeInput(referencia = new Date()) {
  const ano = referencia.getFullYear();
  const mes = String(referencia.getMonth() + 1).padStart(2, '0');
  const dia = String(referencia.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

/**
 * Extrai YYYY-MM-DD local de uma string ISO.
 */
export function extrairDataLocalInput(dataIso) {
  if (!dataIso) return obterHojeInput();
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return obterHojeInput();
  return obterHojeInput(data);
}

/**
 * Extrai HH:mm local de uma string ISO.
 */
export function extrairHoraLocalInput(dataIso) {
  if (!dataIso) return '09:00';
  const data = new Date(dataIso);
  if (Number.isNaN(data.getTime())) return '09:00';
  const hora = String(data.getHours()).padStart(2, '0');
  const min = String(data.getMinutes()).padStart(2, '0');
  return `${hora}:${min}`;
}

/**
 * Combina data (YYYY-MM-DD) e horário (HH:mm) locais em string ISO UTC.
 */
export function combinarDataHorarioParaIso(dataStr, horaStr) {
  const dataValida = dataStr || obterHojeInput();
  const horaValida = horaStr || '09:00';
  const combinado = new Date(`${dataValida}T${horaValida}:00`);
  if (Number.isNaN(combinado.getTime())) {
    return new Date().toISOString();
  }
  return combinado.toISOString();
}
