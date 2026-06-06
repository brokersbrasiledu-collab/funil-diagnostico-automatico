// Cases de prova social exibidos na tela de resultado.
// Estáticos por enquanto (sem custo de scraping). Troque/expanda à vontade,
// ou ligue ao Apify depois para puxar foto/bio ao vivo.

export interface CaseProfile {
  username: string;
  fullName: string;
  bio: string;
  followersCount: number;
  profilePicUrl: string; // caminho em /public/cases ou URL
  resultado: string; // headline do resultado
}

export const CASES: Record<string, CaseProfile> = {
  lamartineposella: {
    username: "lamartineposella",
    fullName: "Lamartine Posella",
    bio: "Empreendedor digital",
    followersCount: 0,
    profilePicUrl: "/cases/lamartine.jpg",
    resultado: "Escalou o perfil para geração consistente de leads",
  },
  ppmelo: {
    username: "ppmelo",
    fullName: "Paulo Porto",
    bio: "Mentor de negócios",
    followersCount: 0,
    profilePicUrl: "/cases/paulo-porto.jpg",
    resultado: "Transformou conteúdo em pipeline de vendas",
  },
  mikelinitakino: {
    username: "mikelinitakino",
    fullName: "Mikelini Takino",
    bio: "Especialista em conteúdo",
    followersCount: 0,
    profilePicUrl: "/cases/mikelini.jpg",
    resultado: "Aumentou alcance e conversão com o Método CORE",
  },
};

export const CASE_LIST = Object.values(CASES);
