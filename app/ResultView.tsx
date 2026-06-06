"use client";

import { useState } from "react";
import type { AnalyzeResult, InstagramProfile } from "@/lib/types";
import { CASE_LIST } from "@/lib/cases";

const DETALHE_LABELS: Record<string, string> = {
  criativo_visual: "Criativo visual",
  gancho: "Gancho",
  clareza_mensagem: "Clareza da mensagem",
  potencial_retencao: "Potencial de retenção",
  cta: "CTA",
  posicionamento: "Posicionamento",
  autoridade: "Autoridade",
  capacidade_desejo: "Capacidade de desejo",
  potencial_conversao: "Potencial de conversão",
};

function scoreColor(n: number): string {
  if (n >= 7) return "#9aa874"; // sálvia (bom)
  if (n >= 5) return "#b0a473"; // dourado (médio)
  return "#c67f57"; // terracota (fraco)
}

export default function ResultView({
  analysis,
  profile,
}: {
  analysis: AnalyzeResult;
  profile: InstagramProfile;
  answers: Record<string, string>;
}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="result">
      {/* Score geral */}
      <section className="card center">
        <p className="muted">Diagnóstico de @{profile.username}</p>
        <div className="scoreCircle" style={{ borderColor: scoreColor(analysis.score_geral) }}>
          <strong style={{ color: scoreColor(analysis.score_geral) }}>
            {analysis.score_geral.toFixed(1)}
          </strong>
          <span>/ 10</span>
        </div>
        <p className="resumo">{analysis.resumo_estrategico}</p>
      </section>

      {/* Frame shift / oportunidade */}
      <section className="card insight">
        <h3>🔁 O que está acontecendo</h3>
        <p className="big">{analysis.frame_shift.frase_principal}</p>
        <p className="sub">{analysis.frame_shift.frase_apoio}</p>
      </section>
      <section className="card insight green">
        <h3>🚀 Sua oportunidade</h3>
        <p className="big">{analysis.oportunidade.frase_principal}</p>
        <p className="sub">{analysis.oportunidade.frase_apoio}</p>
      </section>

      {/* 3 pilares */}
      <h2 className="sectionTitle">Os 3 pilares do seu conteúdo</h2>
      {analysis.pilares.map((p, i) => (
        <section key={i} className={`card pilar ${p.cor}`}>
          <div className="pilarHead">
            <span className="pilarTitle">
              {p.emoji} {p.titulo}
            </span>
            <span className="pilarNota" style={{ color: scoreColor(p.nota) }}>
              {p.nota}/10
            </span>
          </div>
          <ul className="problemas">
            {p.problemas.map((pr, j) => (
              <li key={j}>{pr}</li>
            ))}
          </ul>
          <p className="impacto">
            <strong>Impacto:</strong> {p.impacto}
          </p>
          <p className="consequencia">
            <strong>Consequência:</strong> {p.consequencia}
          </p>
          {p.excerpts?.map((ex, k) => (
            <div key={k} className="excerpt">
              <p className="trecho">&ldquo;{ex.trecho}&rdquo;</p>
              <p className="obs">{ex.observacao}</p>
              <p className="sugestao">💡 {ex.sugestao}</p>
            </div>
          ))}
        </section>
      ))}

      {/* Detalhes (9 subscores) */}
      <h2 className="sectionTitle">Avaliação detalhada</h2>
      <section className="card">
        {Object.entries(analysis.detalhes || {}).map(([key, v]) => (
          <div key={key} className="detalhe">
            <div className="detalheHead">
              <span>{DETALHE_LABELS[key] || key}</span>
              <strong style={{ color: scoreColor(v.nota) }}>{v.nota}/10</strong>
            </div>
            <div className="detalheBar">
              <div
                style={{
                  width: `${v.nota * 10}%`,
                  background: scoreColor(v.nota),
                }}
              />
            </div>
            <p className="detalheFeedback">{v.feedback}</p>
          </div>
        ))}
      </section>

      {/* Cases (prova social) */}
      <h2 className="sectionTitle">Corretores que destravaram o Instagram</h2>
      <section className="cases">
        {CASE_LIST.map((c) => (
          <div key={c.username} className="caseCard">
            <img src={c.profilePicUrl} alt={c.fullName} referrerPolicy="no-referrer" />
            <strong>{c.fullName}</strong>
            <span>{c.resultado}</span>
          </div>
        ))}
      </section>

      {/* FAQ */}
      <h2 className="sectionTitle">Perguntas frequentes</h2>
      <section className="card faq">
        {analysis.faq?.map((f, i) => (
          <div key={i} className="faqItem">
            <button onClick={() => setOpenFaq(openFaq === i ? null : i)}>
              {f.pergunta}
              <span>{openFaq === i ? "−" : "+"}</span>
            </button>
            {openFaq === i && <p>{f.resposta}</p>}
          </div>
        ))}
      </section>

      {/* CTA final */}
      <section className="card center ctaFinal">
        <h2>Quer destravar seu perfil com a gente?</h2>
        <p className="sub">
          Agende uma call de diagnóstico gratuita e receba um plano de ação
          personalizado para o seu nicho.
        </p>
        <a
          className="cta"
          href="https://wa.me/?text=Quero%20minha%20call%20de%20diagn%C3%B3stico"
          target="_blank"
          rel="noreferrer"
        >
          Quero minha call gratuita →
        </a>
      </section>
    </div>
  );
}
