"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { QUIZ } from "./quiz-config";
import type {
  AnalyzeResult,
  InstagramPost,
  InstagramProfile,
} from "@/lib/types";
import ResultView from "./ResultView";

type Screen =
  | "landing"
  | "loadingProfile"
  | "profile"
  | "quiz"
  | "posts"
  | "contact"
  | "analyzing"
  | "result";

function newSessionId(): string {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => {
    const r = Math.floor(Math.random() * 256) & (15 >> (Number(c) / 4));
    return (Number(c) ^ r).toString(16);
  });
}

export default function Page() {
  const [screen, setScreen] = useState<Screen>("landing");
  const [handle, setHandle] = useState("");
  const [profile, setProfile] = useState<InstagramProfile | null>(null);
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [selectedPost, setSelectedPost] = useState<InstagramPost | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizIndex, setQuizIndex] = useState(0);
  const [contact, setContact] = useState({ nome: "", email: "", whatsapp: "" });
  const [analysis, setAnalysis] = useState<AnalyzeResult | null>(null);
  const [error, setError] = useState("");
  const [analyzingMsg, setAnalyzingMsg] = useState("Preparando análise...");

  const sessionId = useRef<string>("");
  if (!sessionId.current) sessionId.current = newSessionId();

  // ── tracking ──────────────────────────────────────────────
  const track = (step: string, extra: Record<string, unknown> = {}) => {
    const utm =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: sessionId.current,
        instagram_handle: handle.replace(/^@/, ""),
        utm_source: utm.get("utm_source") || "",
        utm_medium: utm.get("utm_medium") || "",
        utm_campaign: utm.get("utm_campaign") || "",
        step,
        ...extra,
      }),
    }).catch(() => {});
  };

  useEffect(() => {
    track("landing_view");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── passo 1: buscar perfil ────────────────────────────────
  const submitHandle = async () => {
    const clean = handle.replace(/^@/, "").trim();
    if (!clean) return;
    setError("");
    setScreen("loadingProfile");
    track("handle_submitted", { metadata: { handle: clean } });
    try {
      const res = await fetch(
        `/api/instagram?username=${encodeURIComponent(clean)}`
      );
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Perfil não encontrado");
      setProfile(data.profile);
      setPosts(data.posts || []);
      track("profile_loaded", {
        metadata: { followers: data.profile.followersCount },
      });
      // detecta público-alvo (ICP imobiliário) em background — não bloqueia
      fetch("/api/detect-publico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: data.profile.username,
          bio: data.profile.bio,
          businessCategory: data.profile.businessCategory,
          isVerified: data.profile.isVerified,
        }),
      }).catch(() => {});
      setScreen("profile");
    } catch (e) {
      setError((e as Error).message);
      setScreen("landing");
    }
  };

  // ── quiz ──────────────────────────────────────────────────
  const answerQuiz = (field: string, value: string) => {
    setAnswers((a) => ({ ...a, [field]: value }));
    track(`quiz_step_${quizIndex + 1}`, { step_number: quizIndex + 1 });
    if (quizIndex + 1 < QUIZ.length) {
      setQuizIndex(quizIndex + 1);
    } else {
      setScreen("posts");
    }
  };

  // ── análise (leads + transcribe + analyze + patch) ─────────
  const runAnalysis = async () => {
    if (!selectedPost || !profile) return;
    setError("");
    setScreen("analyzing");
    track("analysis_started");

    const leadData = {
      ...answers,
      perfil_confirmado: "sim",
      instagram_handle: profile.username,
      seguidores_count: String(profile.followersCount),
      nome: contact.nome,
      email: contact.email,
      whatsapp: contact.whatsapp,
    };

    try {
      // 1. cria o lead (paralelo à transcrição)
      setAnalyzingMsg("Salvando seus dados...");
      const leadPromise = fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...leadData, post_selecionado: selectedPost }),
      }).then((r) => r.json());

      // 2. transcreve o vídeo do post (se houver vídeo)
      setAnalyzingMsg("Ouvindo o seu vídeo...");
      let transcription = "";
      if (selectedPost.videoUrl) {
        const tr = await fetch("/api/transcribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ videoUrl: selectedPost.videoUrl }),
        }).then((r) => r.json());
        transcription = tr.transcription || "";
      }

      // 3. roda a análise
      setAnalyzingMsg("Analisando seu conteúdo com IA...");
      const analyzeRes = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post: selectedPost,
          leadData,
          transcription,
        }),
      }).then((r) => r.json());

      if (!analyzeRes.success)
        throw new Error(analyzeRes.error || "Falha na análise");

      const result: AnalyzeResult = analyzeRes.result;
      setAnalysis(result);

      // 4. salva o resultado no lead (patch)
      const lead = await leadPromise;
      if (lead?.id) {
        fetch(`/api/leads/${lead.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resultado_analise: result }),
        }).catch(() => {});
      }

      // 5. dispara o webhook COMPLETO para o CRM (todos os dados num payload só)
      const utm =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : new URLSearchParams();
      fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId.current,
          contato: contact,
          profile,
          answers,
          post: selectedPost,
          transcription,
          analysis: result,
          utm: {
            source: utm.get("utm_source") || "",
            medium: utm.get("utm_medium") || "",
            campaign: utm.get("utm_campaign") || "",
          },
        }),
      }).catch(() => {});

      track("result_viewed", { metadata: { score: result.score_geral } });
      setScreen("result");
    } catch (e) {
      setError((e as Error).message);
      setScreen("contact");
    }
  };

  // mensagens rotativas na tela de análise
  useEffect(() => {
    if (screen !== "analyzing") return;
    const msgs = [
      "Analisando seu gancho...",
      "Avaliando retenção e CTA...",
      "Comparando com perfis de referência...",
      "Montando seu diagnóstico...",
    ];
    let i = 0;
    const t = setInterval(() => {
      setAnalyzingMsg(msgs[i % msgs.length]);
      i++;
    }, 4000);
    return () => clearInterval(t);
  }, [screen]);

  const currentQuestion = QUIZ[quizIndex];
  const contactValid =
    contact.nome.trim() &&
    /\S+@\S+\.\S+/.test(contact.email) &&
    contact.whatsapp.replace(/\D/g, "").length >= 10;

  const progress = useMemo(() => {
    const order: Screen[] = ["profile", "quiz", "posts", "contact"];
    const base = order.indexOf(screen);
    if (screen === "quiz") return 15 + (quizIndex / QUIZ.length) * 55;
    if (base === -1) return screen === "landing" ? 0 : 100;
    return [10, 70, 80, 92][base];
  }, [screen, quizIndex]);

  // ── render ────────────────────────────────────────────────
  return (
    <main className="wrap">
      {screen !== "landing" && (
        <div className="brandbar small">
          <img src="/logo-bbr.png" alt="Brokers Brasil" />
        </div>
      )}

      {screen !== "landing" &&
        screen !== "result" &&
        screen !== "analyzing" && (
          <div className="progress">
            <div className="bar" style={{ width: `${progress}%` }} />
          </div>
        )}

      {screen === "landing" && (
        <section className="card center">
          <div className="brandbar hero">
            <img src="/logo-bbr.png" alt="Brokers Brasil" />
          </div>
          <span className="badge">Diagnóstico Gratuito para Corretores</span>
          <h1>
            Descubra por que seu Instagram <br />
            <span className="grad">não gera clientes qualificados</span>
          </h1>
          <p className="sub">
            Análise automática do seu perfil + um post, com IA. Em 2 minutos
            você recebe um diagnóstico dos 3 pilares que separam um perfil que
            atrai curioso de um que gera lead com potencial de compra.
          </p>
          <div className="handleBox">
            <span>@</span>
            <input
              autoFocus
              placeholder="seu_perfil"
              value={handle.replace(/^@/, "")}
              onChange={(e) => {
                setHandle(e.target.value);
                track("landing_view", {
                  instagram_handle: e.target.value.replace(/^@/, ""),
                });
              }}
              onKeyDown={(e) => e.key === "Enter" && submitHandle()}
            />
          </div>
          <button className="cta" onClick={submitHandle}>
            Analisar meu perfil →
          </button>
          {error && <p className="err">{error}</p>}
          <p className="fine">Leva ~2 minutos · 100% gratuito</p>
        </section>
      )}

      {screen === "loadingProfile" && (
        <section className="card center">
          <div className="spinner" />
          <h2>Buscando seu perfil...</h2>
          <p className="sub">Lendo @{handle.replace(/^@/, "")} no Instagram</p>
        </section>
      )}

      {screen === "profile" && profile && (
        <section className="card center">
          <img
            className="avatar"
            src={profile.profilePicUrl}
            alt={profile.fullName}
            referrerPolicy="no-referrer"
          />
          <h2>{profile.fullName}</h2>
          <p className="muted">@{profile.username}</p>
          <div className="stats">
            <div>
              <strong>{profile.followersCount.toLocaleString("pt-BR")}</strong>
              <span>seguidores</span>
            </div>
            <div>
              <strong>{profile.postsCount}</strong>
              <span>posts</span>
            </div>
          </div>
          {profile.bio && <p className="bio">{profile.bio}</p>}
          <p className="sub">É esse o seu perfil?</p>
          <button className="cta" onClick={() => setScreen("quiz")}>
            Sim, sou eu →
          </button>
          <button className="link" onClick={() => setScreen("landing")}>
            Não, trocar perfil
          </button>
        </section>
      )}

      {screen === "quiz" && currentQuestion && (
        <section className="card">
          <p className="step">
            Pergunta {quizIndex + 1} de {QUIZ.length}
          </p>
          <h2>{currentQuestion.pergunta}</h2>
          <div className="options">
            {currentQuestion.options.map((o) => (
              <button
                key={o.value}
                className="option"
                onClick={() => answerQuiz(currentQuestion.field, o.value)}
              >
                {o.emoji && <span className="oe">{o.emoji}</span>}
                {o.label}
              </button>
            ))}
          </div>
          {quizIndex > 0 && (
            <button className="link" onClick={() => setQuizIndex(quizIndex - 1)}>
              ← Voltar
            </button>
          )}
        </section>
      )}

      {screen === "posts" && (
        <section className="card">
          <h2>Escolha um post para analisarmos</h2>
          <p className="sub">
            Selecione o vídeo/post que melhor representa seu conteúdo.
          </p>
          <div className="grid">
            {posts.map((p) => (
              <button
                key={p.id}
                className={`thumb ${
                  selectedPost?.id === p.id ? "selected" : ""
                }`}
                onClick={() => setSelectedPost(p)}
              >
                <img src={p.imageUrl} alt="" referrerPolicy="no-referrer" />
                <span className="meta">
                  ❤️ {p.likes} · 💬 {p.comments}
                  {p.type === "video" && " · 🎥"}
                </span>
              </button>
            ))}
          </div>
          <button
            className="cta"
            disabled={!selectedPost}
            onClick={() => setScreen("contact")}
          >
            Continuar →
          </button>
        </section>
      )}

      {screen === "contact" && (
        <section className="card">
          <h2>Quase lá! Onde enviamos seu diagnóstico?</h2>
          <p className="sub">
            Preencha para liberar a análise completa do seu perfil.
          </p>
          <input
            className="field"
            placeholder="Seu nome"
            value={contact.nome}
            onChange={(e) => setContact({ ...contact, nome: e.target.value })}
          />
          <input
            className="field"
            placeholder="Seu melhor e-mail"
            type="email"
            value={contact.email}
            onChange={(e) => setContact({ ...contact, email: e.target.value })}
          />
          <input
            className="field"
            placeholder="WhatsApp (com DDD)"
            value={contact.whatsapp}
            onChange={(e) =>
              setContact({ ...contact, whatsapp: e.target.value })
            }
          />
          <button className="cta" disabled={!contactValid} onClick={runAnalysis}>
            Gerar meu diagnóstico →
          </button>
          {error && <p className="err">{error}</p>}
        </section>
      )}

      {screen === "analyzing" && (
        <section className="card center">
          <div className="spinner big" />
          <h2>Analisando seu perfil</h2>
          <p className="sub">{analyzingMsg}</p>
          <p className="fine">Isso pode levar até 1 minuto. Não feche a página.</p>
        </section>
      )}

      {screen === "result" && analysis && profile && (
        <ResultView
          analysis={analysis}
          profile={profile}
          answers={answers}
        />
      )}
    </main>
  );
}
