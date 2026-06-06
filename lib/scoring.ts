import type { LeadInput } from "./types";

// Lead scoring comercial (0-100) + nível de qualificação.
// Quanto mais "quente" (mais faturamento, já investe em tráfego, já vende),
// maior o score. Ajuste os pesos conforme sua régua de qualificação.
//
// IMPORTANTE: estes campos/valores precisam bater com os slugs do quiz
// (app/quiz-config.ts). Ao mudar o quiz para o seu nicho, atualize aqui também.

export const POINTS: Record<string, Record<string, number>> = {
  faturamento: {
    ate_5k: 10,
    de_5k_a_20k: 25,
    de_20k_a_50k: 35,
    de_50k_a_100k: 45,
    acima_100k: 50,
  },
  trafego_pago: {
    nao_invisto: 5,
    ate_500: 12,
    de_500_a_2k: 20,
    de_2k_a_10k: 28,
    acima_10k: 30,
  },
  instagram_gera_vendas: {
    nao: 4,
    sim_pouco: 10,
    sim_consistente: 18,
  },
  tipo_produto_servico: {
    nenhum_ainda: 2,
    produto_digital: 8,
    servico: 8,
    mentoria_consultoria: 10,
    produto_fisico: 6,
  },
};

export interface ScoreBreakdownItem {
  campo: string;
  valor: string;
  pontos: number;
}

export interface ScoreResult {
  score: number;
  nivel_qualificacao: string;
  breakdown: ScoreBreakdownItem[]; // exatamente o que formou o score
}

function seguidoresBonus(seg: number): number {
  if (seg >= 10000) return 10;
  if (seg >= 2000) return 6;
  if (seg >= 500) return 3;
  return 0;
}

export function scoreLeadDetailed(lead: Partial<LeadInput>): ScoreResult {
  const breakdown: ScoreBreakdownItem[] = [];
  let score = 0;

  for (const field of Object.keys(POINTS)) {
    const valor = (lead as Record<string, string>)[field] || "";
    const pontos = POINTS[field][valor] ?? 0;
    score += pontos;
    breakdown.push({ campo: field, valor, pontos });
  }

  const seg = Number(lead.seguidores_count) || 0;
  const bonus = seguidoresBonus(seg);
  if (bonus) {
    score += bonus;
    breakdown.push({ campo: "seguidores_count", valor: String(seg), pontos: bonus });
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let nivel = "frio";
  if (score >= 70) nivel = "quente";
  else if (score >= 40) nivel = "potencial";

  return { score, nivel_qualificacao: nivel, breakdown };
}

// Wrapper simples (compatível com o uso anterior).
export function scoreLead(lead: Partial<LeadInput>): {
  score: number;
  nivel_qualificacao: string;
} {
  const { score, nivel_qualificacao } = scoreLeadDetailed(lead);
  return { score, nivel_qualificacao };
}
