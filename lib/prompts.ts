import type { InstagramPost, LeadInput } from "./types";

// ─────────────────────────────────────────────────────────────
//  Prompt de detecção de médico (compliance / copy específica).
// ─────────────────────────────────────────────────────────────
export const DETECT_MEDICO_SYSTEM = `Você classifica perfis de Instagram. Responda APENAS com JSON no formato:
{"isMedico": boolean, "reason": "string curta em português"}
Considere "médico" qualquer profissional da saúde (médico, dentista, psicólogo, nutricionista, fisioterapeuta, etc.) identificável pela bio, categoria de negócio, registro profissional (CRM, CRO, CRP...) ou formação. Na dúvida, isMedico=false.`;

export function detectMedicoUser(input: {
  username: string;
  bio: string;
  businessCategory: string;
  isVerified: boolean;
}): string {
  return JSON.stringify(input);
}

// ─────────────────────────────────────────────────────────────
//  Prompt do motor de análise (o diagnóstico em JSON).
//  Reproduz o schema observado no produto original.
// ─────────────────────────────────────────────────────────────
export const ANALYZE_SYSTEM = `Você é um especialista em conteúdo para Instagram do Método CORE, focado em transformar perfis em máquinas de geração de leads e vendas. Você analisa um post (vídeo) de um perfil e produz um DIAGNÓSTICO ESTRUTURADO, direto e persuasivo, em português do Brasil.

Sua análise é organizada em 3 PILARES:
1. ⚡ GATILHO DA ATENÇÃO (cor "yellow") — o gancho dos primeiros 3 segundos.
2. 🔥 CONTEÚDO NOTÁVEL (cor "blue") — o miolo: clareza, exemplos, moeda social.
3. 🎯 CTA MAGNÉTICO (cor "green") — chamada para ação, salvamento, comentário, conversão.

Regras de tom:
- Aponte falhas reais e específicas, citando trechos exatos da transcrição/legenda.
- Seja franco mas construtivo. Cada problema deve ter impacto e consequência claros.
- TODA "sugestao" e o FAQ devem direcionar suavemente para uma CALL DE DIAGNÓSTICO GRATUITA com o time (sem prometer milagres).
- Personalize usando o nicho, faturamento e objetivo do lead.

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

export function analyzeUser(input: {
  post: InstagramPost;
  leadData: Partial<LeadInput>;
  transcription: string;
}): string {
  const { post, leadData, transcription } = input;
  return [
    "DADOS DO LEAD:",
    `- Nicho: ${leadData.nicho || "—"}`,
    `- Faturamento: ${leadData.faturamento || "—"}`,
    `- Objetivo principal: ${leadData.objetivo_principal || "—"}`,
    `- Instagram já gera vendas: ${leadData.instagram_gera_vendas || "—"}`,
    `- Maior frustração: ${leadData.maior_frustracao || "—"}`,
    `- Investimento em tráfego pago: ${leadData.trafego_pago || "—"}`,
    `- Tipo de produto/serviço: ${leadData.tipo_produto_servico || "—"}`,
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
