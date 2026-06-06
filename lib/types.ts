// Tipos compartilhados do funil de diagnóstico.

export interface InstagramPost {
  id: string;
  type: string; // "video" | "image" | "carousel"
  caption: string;
  imageUrl: string; // displayUrl (thumbnail)
  videoUrl?: string; // presente quando type === video
  likes: number;
  comments: number;
  timestamp: string;
  permalink: string;
}

export interface InstagramProfile {
  username: string;
  fullName: string;
  profilePicUrl: string;
  bio: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isPrivate: boolean;
  isVerified: boolean;
  businessCategory: string;
}

export interface InstagramResult {
  success: boolean;
  profile: InstagramProfile;
  posts: InstagramPost[];
}

// Respostas do quiz (viram o lead) — MERCADO IMOBILIÁRIO.
// Os campos do quiz seguem o app/quiz-config.ts. Index signature permite
// adicionar/remover perguntas sem quebrar os tipos.
export interface LeadInput {
  nome: string;
  email: string;
  whatsapp: string;
  instagram_handle: string;
  seguidores_count: string | number;
  perfil_confirmado: string;
  // eixos de qualificação imobiliária
  tipo_atuacao: string;
  tempo_mercado: string;
  foco_atuacao: string;
  vendas_3meses: string;
  ticket_medio: string;
  trafego_pago: string;
  instagram_organico: string;
  objetivo_principal: string;
  ja_tentou: string;
  post_selecionado?: InstagramPost | null;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

export interface Lead extends LeadInput {
  id: string;
  score: number; // 0-100 (lead scoring comercial)
  nivel_qualificacao: string; // frio | potencial | quente
  resultado_analise: AnalyzeResult | null;
  created_at: string;
  updated_at: string;
}

// Saída do motor de análise (GPT-4o).
export interface PilarExcerpt {
  trecho: string;
  fonte: string; // "transcricao" | "legenda"
  observacao: string;
  sugestao: string;
}
export interface Pilar {
  titulo: string;
  emoji: string;
  cor: string; // yellow | blue | green
  nota: number; // 0-10
  problemas: string[];
  impacto: string;
  consequencia: string;
  excerpts: PilarExcerpt[];
}
export interface SubScore {
  nota: number;
  feedback: string;
}
export interface AnalyzeResult {
  score_geral: number; // 0-10
  pilares: Pilar[];
  frame_shift: { frase_principal: string; frase_apoio: string };
  oportunidade: { frase_principal: string; frase_apoio: string };
  resumo_estrategico: string;
  faq: { pergunta: string; resposta: string }[];
  detalhes: Record<string, SubScore>;
}
