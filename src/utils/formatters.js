const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const formatadorHora = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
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
