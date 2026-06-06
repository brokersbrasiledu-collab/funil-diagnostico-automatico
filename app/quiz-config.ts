// Configuração das perguntas de múltipla escolha do quiz.
// `field` = chave salva no lead. `value` = slug (igual ao original).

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
    field: "nicho",
    pergunta: "Qual o seu nicho de atuação?",
    options: [
      { value: "empresario", label: "Empresário / Negócios", emoji: "💼" },
      { value: "saude", label: "Saúde e bem-estar", emoji: "🩺" },
      { value: "infoproduto", label: "Infoprodutor / Educador", emoji: "🎓" },
      { value: "estetica", label: "Estética e beleza", emoji: "💅" },
      { value: "coach", label: "Coach / Mentor", emoji: "🧠" },
      { value: "outro", label: "Outro", emoji: "✨" },
    ],
  },
  {
    field: "faturamento",
    pergunta: "Qual seu faturamento mensal hoje?",
    options: [
      { value: "ate_5k", label: "Até R$ 5 mil" },
      { value: "de_5k_a_20k", label: "R$ 5 mil a R$ 20 mil" },
      { value: "de_20k_a_50k", label: "R$ 20 mil a R$ 50 mil" },
      { value: "de_50k_a_100k", label: "R$ 50 mil a R$ 100 mil" },
      { value: "acima_100k", label: "Acima de R$ 100 mil" },
    ],
  },
  {
    field: "objetivo_principal",
    pergunta: "Qual seu principal objetivo no Instagram?",
    options: [
      { value: "construir_autoridade", label: "Construir autoridade", emoji: "👑" },
      { value: "gerar_leads", label: "Gerar leads qualificados", emoji: "🎯" },
      { value: "vender_mais", label: "Vender mais", emoji: "💰" },
      { value: "crescer_seguidores", label: "Crescer seguidores", emoji: "📈" },
    ],
  },
  {
    field: "instagram_gera_vendas",
    pergunta: "O seu Instagram já gera vendas?",
    options: [
      { value: "nao", label: "Não, nenhuma" },
      { value: "sim_pouco", label: "Sim, mas pouco" },
      { value: "sim_consistente", label: "Sim, de forma consistente" },
    ],
  },
  {
    field: "maior_frustracao",
    pergunta: "Qual sua maior frustração hoje?",
    options: [
      { value: "sem_conversao", label: "Tenho audiência mas não converto" },
      { value: "pouco_alcance", label: "Pouco alcance / engajamento" },
      { value: "sem_tempo", label: "Falta de tempo pra postar" },
      { value: "sem_estrategia", label: "Não tenho uma estratégia clara" },
    ],
  },
  {
    field: "trafego_pago",
    pergunta: "Quanto você investe em tráfego pago por mês?",
    options: [
      { value: "nao_invisto", label: "Não invisto" },
      { value: "ate_500", label: "Até R$ 500" },
      { value: "de_500_a_2k", label: "R$ 500 a R$ 2 mil" },
      { value: "de_2k_a_10k", label: "R$ 2 mil a R$ 10 mil" },
      { value: "acima_10k", label: "Acima de R$ 10 mil" },
    ],
  },
  {
    field: "tipo_produto_servico",
    pergunta: "Qual o tipo do seu produto/serviço?",
    options: [
      { value: "produto_digital", label: "Produto digital", emoji: "💻" },
      { value: "servico", label: "Serviço", emoji: "🤝" },
      { value: "mentoria_consultoria", label: "Mentoria / Consultoria", emoji: "🎯" },
      { value: "produto_fisico", label: "Produto físico", emoji: "📦" },
      { value: "nenhum_ainda", label: "Ainda não tenho", emoji: "🚀" },
    ],
  },
];
