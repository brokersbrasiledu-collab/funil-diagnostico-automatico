// Configuração das perguntas do quiz — MERCADO IMOBILIÁRIO.
// `field` = chave salva no lead. `value` = slug (usado no scoring e no webhook).
//
// Lógica de qualificação por trás das perguntas (4 eixos):
//   1. QUEM É (ICP)        → tipo_atuacao  (corretor / dono / incorporadora / fora do perfil)
//   2. CAPACIDADE          → vendas_3meses + ticket_medio  (renda real é comissão, então medimos volume × ticket)
//   3. MATURIDADE MKT      → trafego_pago + instagram_organico
//   4. CONTEXTO / DOR      → tempo_mercado + foco_atuacao + objetivo_principal + ja_tentou
//
// UX: tudo single-tap, conversacional, com emoji. ~9 toques, rápido.

export interface QuizOption {
  value: string;
  label: string;
  emoji?: string;
}
export interface QuizQuestion {
  field: string;
  pergunta: string;
  subtitulo?: string;
  options: QuizOption[];
}

export const QUIZ: QuizQuestion[] = [
  {
    field: "tipo_atuacao",
    pergunta: "Como você atua no mercado imobiliário hoje?",
    subtitulo: "Pra gente calibrar o diagnóstico pro seu momento.",
    options: [
      { value: "corretor_autonomo", label: "Corretor(a) autônomo(a)", emoji: "🏠" },
      { value: "corretor_imobiliaria", label: "Corretor(a) em uma imobiliária", emoji: "🤝" },
      { value: "dono_imobiliaria", label: "Dono(a) de imobiliária", emoji: "🏢" },
      { value: "incorporadora", label: "Incorporadora / Loteadora", emoji: "🏗️" },
      { value: "fora_perfil", label: "Atuo em volta do mercado (foto, vídeo, arquitetura...)", emoji: "🎬" },
    ],
  },
  {
    field: "tempo_mercado",
    pergunta: "Há quanto tempo você está no mercado imobiliário?",
    options: [
      { value: "menos_1_ano", label: "Menos de 1 ano", emoji: "🌱" },
      { value: "de_1_a_3_anos", label: "1 a 3 anos", emoji: "📈" },
      { value: "de_3_a_5_anos", label: "3 a 5 anos", emoji: "🔑" },
      { value: "mais_5_anos", label: "Mais de 5 anos", emoji: "🏆" },
    ],
  },
  {
    field: "foco_atuacao",
    pergunta: "Qual é o seu principal foco de vendas?",
    options: [
      { value: "lancamentos", label: "Lançamentos", emoji: "🚀" },
      { value: "terceiros", label: "Imóveis de terceiros (captação)", emoji: "🔍" },
      { value: "exclusividade", label: "Imóveis com exclusividade", emoji: "⭐" },
      { value: "carteira_imobiliaria", label: "Carteira da imobiliária", emoji: "📂" },
      { value: "misto", label: "Um pouco de cada", emoji: "🔀" },
    ],
  },
  {
    field: "vendas_3meses",
    pergunta: "Quantas vendas você fechou nos últimos 3 meses?",
    options: [
      { value: "nenhuma", label: "Nenhuma ainda", emoji: "😬" },
      { value: "de_1_a_3", label: "1 a 3 vendas", emoji: "🙂" },
      { value: "de_4_a_10", label: "4 a 10 vendas", emoji: "🔥" },
      { value: "mais_10", label: "Mais de 10 vendas", emoji: "🚀" },
    ],
  },
  {
    field: "ticket_medio",
    pergunta: "Qual o ticket médio dos imóveis que você vende?",
    options: [
      { value: "ate_300k", label: "Até R$ 300 mil", emoji: "🏘️" },
      { value: "de_300k_a_700k", label: "R$ 300 mil a R$ 700 mil", emoji: "🏠" },
      { value: "de_700k_a_1_5mi", label: "R$ 700 mil a R$ 1,5 mi", emoji: "🏡" },
      { value: "acima_1_5mi", label: "Acima de R$ 1,5 mi", emoji: "🏰" },
    ],
  },
  {
    field: "trafego_pago",
    pergunta: "Como está sua geração de leads com anúncios (tráfego pago)?",
    options: [
      { value: "nao_invisto", label: "Ainda não invisto em tráfego", emoji: "🚫" },
      { value: "sem_resultado", label: "Invisto, mas não vi resultado relevante", emoji: "😕" },
      { value: "leads_desqualificados", label: "Gero leads, mas a maioria não tem perfil de compra", emoji: "🥶" },
      { value: "leads_qualificados", label: "Gero leads qualificados de forma consistente", emoji: "🎯" },
    ],
  },
  {
    field: "instagram_organico",
    pergunta: "E o seu Instagram orgânico (conteúdo do dia a dia)?",
    options: [
      { value: "perfil_parado", label: "Perfil parado / não produzo", emoji: "💤" },
      { value: "posta_sem_leads", label: "Posto com frequência, mas não gera leads", emoji: "📭" },
      { value: "leads_desqualificados", label: "Gera leads, mas a maioria é desqualificada", emoji: "🌀" },
      { value: "estrategia_validada", label: "Tenho estratégia validada que gera leads bons", emoji: "✅" },
    ],
  },
  {
    field: "objetivo_principal",
    pergunta: "O que você mais quer destravar agora?",
    options: [
      { value: "gerar_leads", label: "Gerar leads qualificados pelo Instagram", emoji: "🎯" },
      { value: "autoridade", label: "Virar referência / autoridade na minha região", emoji: "👑" },
      { value: "escalar_vendas", label: "Escalar minhas vendas e bater metas", emoji: "📊" },
      { value: "previsibilidade", label: "Ter previsibilidade comercial", emoji: "🧭" },
    ],
  },
  {
    field: "ja_tentou",
    pergunta: "O que você já tentou pra gerar clientes pelo Instagram?",
    options: [
      { value: "sozinho", label: "Postar por conta própria", emoji: "🙋" },
      { value: "agencia_trafego", label: "Já contratei agência / gestor de tráfego", emoji: "💸" },
      { value: "curso_mentoria", label: "Já fiz curso ou mentoria", emoji: "🎓" },
      { value: "nunca_investi", label: "Nunca investi de verdade nisso", emoji: "🤷" },
    ],
  },
];
