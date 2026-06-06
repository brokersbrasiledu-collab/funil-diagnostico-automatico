# Diagnóstico Automático de Instagram — Funil (réplica)

Funil que recria o fluxo do `diagnostico.corestudio.ai`: o usuário digita o @ do
Instagram, confirma o perfil, responde um quiz, escolhe um post, deixa contato e
recebe um diagnóstico gerado por IA (3 pilares + 9 sub-notas + cases + CTA).

Stack: **Next.js 14 (App Router) + TypeScript**, deploy na **Vercel**.

---

## 1. Quais contas/APIs você precisa criar

| Serviço | Para quê | Onde pegar a chave | Variável |
|---------|----------|--------------------|----------|
| **Apify** | Scraping do Instagram (perfil + posts) | console.apify.com → Settings → Integrations → API token | `APIFY_TOKEN` |
| **OpenAI** | Motor de análise (GPT-4o) + detectar médico | platform.openai.com/api-keys | `OPENAI_API_KEY` |
| **Groq** | Transcrição dos vídeos (whisper-large-v3) | console.groq.com/keys | `GROQ_API_KEY` |
| **Vercel** | Hospedagem | vercel.com (login com GitHub) | — |
| **GoHighLevel** | CRM (DEPOIS) | só quando for integrar | `CRM_WEBHOOK_URL` |

Custos aproximados por diagnóstico: Apify ~US$0,002–0,01 · Groq transcrição
(free tier generoso) · OpenAI GPT-4o ~US$0,02–0,05. Bem barato por lead.

> O Apify exige adicionar um cartão para usar o actor além do free tier mensal
> (~US$5 grátis/mês, suficiente para testar bastante).

---

## 2. Rodar localmente

```bash
cp .env.example .env.local      # preencha APIFY_TOKEN, OPENAI_API_KEY, GROQ_API_KEY
npm install
npm run dev                     # http://localhost:3000
```

Sem as chaves o site abre normalmente, mas a busca de Instagram/análise retorna
erro tratado (não quebra). Com as 3 chaves, o funil roda de ponta a ponta.

---

## 3. Subir na Vercel (passo a passo)

1. Suba este projeto para um repositório no GitHub.
2. Em vercel.com → **Add New → Project** → importe o repositório.
3. A Vercel detecta Next.js sozinho (não precisa configurar build).
4. Em **Environment Variables**, adicione as 3 chaves:
   `APIFY_TOKEN`, `OPENAI_API_KEY`, `GROQ_API_KEY`.
5. **Deploy**. Em ~1 min você recebe uma URL `…vercel.app`.

### Domínio — "subir como root principal de todos"
Você tem 3 opções, da mais segura para a mais radical:

- **Subdomínio (recomendado p/ testar):** aponte `diagnostico.seudominio.com`
  para este projeto. Não mexe no seu site principal. É o que o original faz
  (`diagnostico.corestudio.ai`).
- **Path no site atual:** manter o site principal e servir o funil em
  `seudominio.com/diagnostico` (precisa de proxy/rewrite — dá mais trabalho).
- **Root principal:** apontar `seudominio.com` direto para este projeto.
  Só faça isso se este funil for mesmo a home do negócio — senão começa por
  subdomínio. Em Vercel: Project → **Settings → Domains → Add**.

> Recomendação: comece com **subdomínio** (`diagnostico.…`). Zero risco para o
> que você já tem no ar, e migra para root depois com 2 cliques se quiser.

### ⚠️ Timeout de funções
As rotas pesadas (`/api/analyze` ~35s, `/api/instagram`, `/api/transcribe`) já
estão com `maxDuration = 60`. O plano **Hobby** da Vercel permite até 60s, então
funciona para testar. Se notar timeout sob carga, o plano **Pro** sobe o limite.

---

## 4. Estrutura do projeto

```
app/
  page.tsx            ← funil (state machine: landing→perfil→quiz→posts→contato→análise→resultado)
  ResultView.tsx      ← tela de resultado (score, 3 pilares, detalhes, cases, FAQ, CTA)
  quiz-config.ts      ← as 7 perguntas do quiz (edite à vontade)
  globals.css         ← tema visual
  api/
    track/            ← analytics do funil
    instagram/        ← GET perfil+posts (Apify)
    detect-medico/    ← POST classifica perfil de saúde (OpenAI)
    transcribe/       ← POST transcreve vídeo (Groq Whisper)
    leads/            ← POST cria lead + scoring  |  [id]/ PATCH grava análise
    analyze/          ← POST diagnóstico (GPT-4o)
    case-profile/     ← cases de prova social (estático)
lib/
  apify.ts  openai.ts  groq.ts          ← integrações
  scoring.ts                            ← lead scoring 0-100 (frio/potencial/quente)
  leadStore.ts                          ← armazenamento EM MEMÓRIA (trocar por DB depois)
  webhook.ts                            ← dispatcher pro CRM (GoHighLevel) — pronto, inativo
  prompts.ts                            ← prompts da IA (o "cérebro" da análise)
  types.ts  cases.ts
```

---

## 5. Integração com GoHighLevel (quando você quiser)

Já está tudo preparado — **você não precisa mexer no código**, só preencher 1
variável:

1. No GoHighLevel, crie um **Workflow** com trigger **Inbound Webhook** e copie a URL.
2. Defina `CRM_WEBHOOK_URL` com essa URL (em `.env.local` e na Vercel).
3. Pronto. A partir daí o sistema envia automaticamente:
   - `lead.created` — assim que o lead preenche o contato (com nome, email,
     whatsapp, respostas do quiz, **score** e **nível de qualificação**).
   - `lead.analyzed` — quando o diagnóstico fica pronto (com o score do diagnóstico).
   - `funnel.track` — eventos-chave do funil.

Enquanto `CRM_WEBHOOK_URL` estiver vazio, esses eventos só aparecem no log
(nada é enviado). O envio é "fire-and-forget": se o CRM cair, o funil não quebra.

> Mapeamento de campos: o payload vai **achatado (flat)** em JSON, justamente pra
> facilitar o mapping de campos no GHL.

---

## 6. O que ainda é "provisório" (e como evoluir depois)

- **Leads em memória:** não persistem entre reinícios/instâncias serverless. Para
  testar o fluxo está ok; o destino real dos leads será o webhook do GHL (e/ou um
  banco). Trocar = reimplementar `lib/leadStore.ts` (ex.: Supabase).
- **Cases de prova social:** estáticos em `lib/cases.ts`. Adicione as fotos em
  `public/cases/` (ex.: `lamartine.jpg`) ou troque pelos seus cases reais.
- **Prompt da análise:** em `lib/prompts.ts`. É aí que você ajusta tom, pilares e
  o direcionamento para a call.
- **Quiz:** em `app/quiz-config.ts`. Adicione/edite perguntas e opções.

---

## Referência
Mapeamento técnico do funil original em [`MAPEAMENTO-TECNICO.md`](./MAPEAMENTO-TECNICO.md).
