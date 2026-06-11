// Estimativas educativas — não são promessas de valores reais.
// Taxa do rotativo de cartão: ~12-15% ao mês (Banco Central, média 2024).
// Desconto à vista: 40-50% (estimativa conservadora baseada em campanhas de renegociação).

export const TAXA_MENSAL_PADRAO = 0.13; // 13% ao mês
export const DESCONTO_AVISTA_PADRAO = 0.45; // 45% de desconto

export function projetarDivida(valor: number, meses: number, taxa = TAXA_MENSAL_PADRAO): number {
  return valor * Math.pow(1 + taxa, meses);
}

export function estimarNegociacao(valor: number, desconto = DESCONTO_AVISTA_PADRAO): number {
  return valor * (1 - desconto);
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function totalDividas(dividas: { valor: number }[]): number {
  return dividas.reduce((acc, d) => acc + d.valor, 0);
}
