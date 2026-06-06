import type { LeadInput } from "./types";

// Lead scoring comercial (0-100) + nível de qualificação.
// Quanto mais "quente" (mais faturamento, já investe em tráfego, já vende),
// maior o score. Ajuste os pesos conforme sua régua de qualificação.
//
// IMPORTANTE: estes campos/valores precisam bater com os slugs do quiz
// (app/quiz-config.ts). Ao mudar o quiz para o seu nicho, atualize aqui também.

export const POINTS: Record<string, Record<string, number>> = {
  // QUEM É (ICP): corretor/dono/incorporadora pontuam; "fora do perfil" zera.
  tipo_atuacao: {
    fora_perfil: 0,
    corretor_autonomo: 12,
    corretor_imobiliaria: 12,
    dono_imobiliaria: 20,
    incorporadora: 22,
  },
  // CAPACIDADE: volume de vendas recente.
  vendas_3meses: {
    nenhuma: 2,
    de_1_a_3: 8,
    de_4_a_10: 16,
    mais_10: 22,
  },
  // CAPACIDADE: ticket médio.
  ticket_medio: {
    ate_300k: 6,
    de_300k_a_700k: 12,
    de_700k_a_1_5mi: 18,
    acima_1_5mi: 22,
  },
  // MATURIDADE: tráfego pago.
  trafego_pago: {
    nao_invisto: 4,
    sem_resultado: 8,
    leads_desqualificados: 12,
    leads_qualificados: 18,
  },
  // MATURIDADE: Instagram orgânico.
  instagram_organico: {
    perfil_parado: 2,
    posta_sem_leads: 6,
    leads_desqualificados: 10,
    estrategia_validada: 14,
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
