import type { AnalyzeResult, InstagramPost, InstagramProfile } from "./types";
import { scoreLeadDetailed } from "./scoring";
import { QUIZ } from "@/app/quiz-config";

// ─────────────────────────────────────────────────────────────
//  Monta o PAYLOAD COMPLETO do lead para enviar ao webhook do CRM.
//  Inclui TUDO: contato, perfil do IG, post analisado + transcrição,
//  score + as respostas que formaram o score (com label legível),
//  e o diagnóstico completo da IA.
// ─────────────────────────────────────────────────────────────

export interface NotifyInput {
  session_id?: string;
  contato: { nome: string; email: string; whatsapp: string };
  profile: InstagramProfile;
  answers: Record<string, string>; // respostas do quiz (campo -> slug)
  post?: InstagramPost | null;
  transcription?: string;
  analysis?: AnalyzeResult | null;
  utm?: { source?: string; medium?: string; campaign?: string };
}

// Mapeia slug -> label legível do quiz, para o CRM mostrar texto humano.
function labelFor(field: string, value: string): string {
  const q = QUIZ.find((x) => x.field === field);
  const opt = q?.options.find((o) => o.value === value);
  return opt?.label || value || "";
}
function perguntaFor(field: string): string {
  return QUIZ.find((x) => x.field === field)?.pergunta || field;
}

export function buildLeadPayload(input: NotifyInput) {
  const { contato, profile, answers, post, transcription, analysis, utm } = input;

  // Score + breakdown (o "porquê" de cada ponto).
  const scored = scoreLeadDetailed({
    ...answers,
    seguidores_count: profile.followersCount,
  });

  // Todas as respostas do quiz, com pergunta + label + pontos que geraram.
  const respostas = QUIZ.map((q) => {
    const valor = answers[q.field] || "";
    const bd = scored.breakdown.find((b) => b.campo === q.field);
    return {
      campo: q.field,
      pergunta: q.pergunta,
      valor, // slug
      label: labelFor(q.field, valor), // texto legível
      pontos: bd ? bd.pontos : 0,
    };
  });

  return {
    // ── identificação ──
    session_id: input.session_id || "",
    enviado_em: new Date().toISOString(),

    // ── contato (dados pessoais) ──
    nome: contato.nome,
    email: contato.email,
    whatsapp: contato.whatsapp,

    // ── perfil do Instagram ──
    instagram_handle: profile.username,
    instagram_nome: profile.fullName,
    instagram_bio: profile.bio,
    seguidores_count: profile.followersCount,
    seguindo_count: profile.followingCount,
    posts_count: profile.postsCount,
    is_verificado: profile.isVerified,
    is_privado: profile.isPrivate,
    categoria_negocio: profile.businessCategory,

    // ── lead scoring (com a justificativa) ──
    score: scored.score,
    nivel_qualificacao: scored.nivel_qualificacao,
    score_breakdown: scored.breakdown, // [{campo, valor, pontos}]
    respostas, // [{campo, pergunta, valor, label, pontos}] — todas as respostas

    // ── post analisado + transcrição ──
    post_analisado: post
      ? {
          id: post.id,
          tipo: post.type,
          permalink: post.permalink,
          legenda: post.caption,
          curtidas: post.likes,
          comentarios: post.comments,
          video_url: post.videoUrl || "",
          imagem_url: post.imageUrl || "",
        }
      : null,
    transcricao_video: transcription || "",

    // ── diagnóstico gerado pela IA ──
    diagnostico: analysis
      ? {
          score_geral: analysis.score_geral,
          resumo_estrategico: analysis.resumo_estrategico,
          pilares: analysis.pilares.map((p) => ({
            titulo: p.titulo,
            nota: p.nota,
            problemas: p.problemas,
            impacto: p.impacto,
            consequencia: p.consequencia,
          })),
          detalhes: analysis.detalhes,
          frame_shift: analysis.frame_shift,
          oportunidade: analysis.oportunidade,
        }
      : null,

    // ── atribuição ──
    utm_source: utm?.source || "",
    utm_medium: utm?.medium || "",
    utm_campaign: utm?.campaign || "",
  };
}

export type LeadPayload = ReturnType<typeof buildLeadPayload>;
