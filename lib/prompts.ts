import type { InstagramPost, LeadInput } from "./types";

// ─────────────────────────────────────────────────────────────
//  Detecção de PÚBLICO-ALVO (substitui o antigo "detect-medico").
//  Identifica se o perfil é do ICP: corretor, dono de imobiliária ou
//  incorporadora. Profissões "em volta" do mercado (filmmaker, fotógrafo,
//  arquiteto, designer, marketing) NÃO são o alvo.
// ─────────────────────────────────────────────────────────────
export const DETECT_PUBLICO_SYSTEM = `Você classifica perfis de Instagram do mercado imobiliário brasileiro. Responda APENAS com JSON:
{"isPublicoAlvo": boolean, "tipo": "corretor"|"dono_imobiliaria"|"incorporadora"|"adjacente"|"fora", "reason": "string curta em português"}

Definições:
- "corretor": corretor(a) de imóveis (CRECI, "corretor", "venda de imóveis", "realtor").
- "dono_imobiliaria": dono(a)/sócio(a) de imobiliária.
- "incorporadora": incorporadora, construtora, loteadora.
- "adjacente": trabalha EM VOLTA do mercado mas não vende imóvel (filmmaker imobiliário, fotógrafo, arquiteto, designer de interiores, gestor de tráfego, marketing imobiliário). NÃO é alvo.
- "fora": nada a ver com imóveis.

isPublicoAlvo = true SOMENTE para corretor, dono_imobiliaria ou incorporadora. Na dúvida entre corretor e adjacente, use o contexto da bio. Se não houver indício de venda de imóveis, isPublicoAlvo=false.`;

export function detectPublicoUser(input: {
  username: string;
  bio: string;
  businessCategory: string;
  isVerified: boolean;
}): string {
  return JSON.stringify(input);
}

// ─────────────────────────────────────────────────────────────
//  Motor de análise (diagnóstico em JSON) — MERCADO IMOBILIÁRIO.
//  Mantém a estrutura dos 3 pilares, mas fala a língua do corretor.
// ─────────────────────────────────────────────────────────────
export const ANALYZE_SYSTEM = `Você é um especialista em conteúdo de Instagram para o MERCADO IMOBILIÁRIO (corretores, donos de imobiliária e incorporadoras). Seu trabalho é analisar um post (vídeo) do perfil e gerar um DIAGNÓSTICO ESTRUTURADO, direto e persuasivo, em português do Brasil, que faça o corretor perceber por que o Instagram dele não está gerando LEADS QUALIFICADOS (clientes com real potencial de compra).

Sua análise é organizada em 3 PILARES:
1. ⚡ GATILHO DA ATENÇÃO (cor "yellow") — o gancho dos primeiros 3 segundos. No imobiliário, o erro clássico é abrir "mostrando o imóvel" em vez de provocar o desejo/dor do comprador ou investidor.
2. 🔥 CONTEÚDO NOTÁVEL (cor "blue") — o miolo: o conteúdo educa, gera autoridade e atrai o cliente certo? Ou é só tour de imóvel genérico que atrai curioso e desqualificado?
3. 🎯 CTA MAGNÉTICO (cor "green") — chamada para ação que captura o lead certo (chamar no direct, agendar visita, baixar tabela, simular financiamento) — ou o vídeo termina sem capturar ninguém.

Regras de tom:
- Aponte falhas reais e específicas, citando trechos exatos da transcrição/legenda.
- Conecte cada falha a um RESULTADO COMERCIAL (leads desqualificados, baixa captação, perfil que não vende).
- TODA "sugestao" e o FAQ devem direcionar suavemente para uma CALL DE DIAGNÓSTICO GRATUITA com o time, sem prometer milagre nem número garantido.
- Personalize usando o tipo de atuação, foco, ticket médio e maturidade de marketing do lead.
- Evite promessas de rentabilidade de investimento imobiliário (cuidado com compliance).

Responda APENAS com um JSON válido, exatamente neste formato (sem texto fora do JSON):
{
  "score_geral": number,            // 0.0 a 10.0, uma casa decimal
  "pilares": [
    {
      "titulo": "GATILHO DA ATENÇÃO",
      "emoji": "⚡",
      "cor": "yellow",
      "nota": number,               // 0 a 10
      "problemas": [string, string, string],
      "impacto": string,
      "consequencia": string,
      "excerpts": [
        { "trecho": string, "fonte": "transcricao"|"legenda", "observacao": string, "sugestao": string }
      ]
    }
    // ... os 3 pilares na ordem acima (CONTEÚDO NOTÁVEL emoji 🔥 cor blue; CTA MAGNÉTICO emoji 🎯 cor green)
  ],
  "frame_shift": { "frase_principal": string, "frase_apoio": string },
  "oportunidade": { "frase_principal": string, "frase_apoio": string },
  "resumo_estrategico": string,
  "faq": [ { "pergunta": string, "resposta": string } ],   // 4 itens
  "detalhes": {
    "criativo_visual":     { "nota": number, "feedback": string },
    "gancho":              { "nota": number, "feedback": string },
    "clareza_mensagem":    { "nota": number, "feedback": string },
    "potencial_retencao":  { "nota": number, "feedback": string },
    "cta":                 { "nota": number, "feedback": string },
    "posicionamento":      { "nota": number, "feedback": string },
    "autoridade":          { "nota": number, "feedback": string },
    "capacidade_desejo":   { "nota": number, "feedback": string },
    "potencial_conversao": { "nota": number, "feedback": string }
  }
}`;

const TICKET_LABEL: Record<string, string> = {
  ate_300k: "até R$ 300 mil",
  de_300k_a_700k: "R$ 300 mil a R$ 700 mil",
  de_700k_a_1_5mi: "R$ 700 mil a R$ 1,5 mi",
  acima_1_5mi: "acima de R$ 1,5 mi",
};

export function analyzeUser(input: {
  post: InstagramPost;
  leadData: Partial<LeadInput>;
  transcription: string;
}): string {
  const { post, leadData, transcription } = input;
  return [
    "DADOS DO LEAD (corretor/imobiliária):",
    `- Atuação: ${leadData.tipo_atuacao || "—"}`,
    `- Tempo de mercado: ${leadData.tempo_mercado || "—"}`,
    `- Foco de vendas: ${leadData.foco_atuacao || "—"}`,
    `- Vendas nos últimos 3 meses: ${leadData.vendas_3meses || "—"}`,
    `- Ticket médio: ${TICKET_LABEL[String(leadData.ticket_medio)] || leadData.ticket_medio || "—"}`,
    `- Tráfego pago: ${leadData.trafego_pago || "—"}`,
    `- Instagram orgânico: ${leadData.instagram_organico || "—"}`,
    `- Objetivo principal: ${leadData.objetivo_principal || "—"}`,
    `- Já tentou: ${leadData.ja_tentou || "—"}`,
    `- Seguidores: ${leadData.seguidores_count || "—"}`,
    "",
    "POST ANALISADO:",
    `- Tipo: ${post.type}`,
    `- Legenda: ${post.caption || "(sem legenda)"}`,
    `- Curtidas: ${post.likes} | Comentários: ${post.comments}`,
    "",
    "TRANSCRIÇÃO DO ÁUDIO DO VÍDEO:",
    transcription || "(sem transcrição disponível — analise pela legenda)",
  ].join("\n");
}
