# Mapeamento Técnico — diagnostico.corestudio.ai

Engenharia reversa do funil de "Diagnóstico Automático" a partir do HAR (`diagnostico.corestudio.ai.har`, 60 requisições de uma sessão completa).

## Stack identificada
- **Hospedagem:** Vercel (`server: Vercel`, `x-vercel-id: gru1::iad1`, região São Paulo→Virginia). Provavelmente **Next.js** (API Routes em `/api/*`).
- **Frontend:** SPA single-page (não há navegação entre páginas no HAR — tudo é client-side + fetch para `/api/*`).
- **Banco/CRM:** Supabase-like (lead com `id` UUID, `created_at`, `updated_at`) + integração **SprintHub** (campos `sprinthub_lead_id`, `sprinthub_opp_id`).
- **IA:** Whisper (transcrição de áudio) + LLM (análise estruturada em JSON, ~35s de latência).
- **Sem autenticação** nas rotas — tudo público, identificado por `session_id` (UUID gerado no client).

---

## Fluxo do funil (ordem real de eventos)

O funil é rastreado via `POST /api/track` a cada passo. Sequência de `step`:

| # | step | O que acontece |
|---|------|----------------|
| 1 | `landing_view` | Landing. Dispara a cada tecla digitada no campo de @ (debounce por caractere: `a`, `al`, `all`...). |
| 2 | `handle_submitted` | Usuário confirma o @. → chama `GET /api/instagram` |
| 3 | `profile_loaded` | Perfil IG carregado (metadata: `{followers}`). Mostra foto/bio para confirmar. → chama `POST /api/detect-medico` |
| 4 | `quiz_step_1` … `quiz_step_12` | Quiz de 12 perguntas (cada resposta coletada). Steps repetem no track (re-render). |
| 5 | `analysis_started` | Após selecionar um post + preencher contato. → `POST /api/leads`, `POST /api/transcribe`, `POST /api/analyze`, `PATCH /api/leads/:id` |
| 6 | `result_viewed` | Mostra resultado (metadata: `{score: 5.2}`). |

Payload base do track:
```json
{"session_id":"<uuid>","step":"quiz_step_1","step_number":1,
 "instagram_handle":"...","metadata":{...},
 "utm_source":"","utm_medium":"","utm_campaign":""}
```

---

## Dados coletados no quiz (→ viram o lead)

Mapeamento campo → valores observados (os `value` são slugs, o label é UI):

| Campo (lead) | Exemplo de valor | Pergunta provável |
|--------------|------------------|-------------------|
| `perfil_confirmado` | `sim` | "Esse é seu perfil?" |
| `nicho` | `empresario` | Nicho de atuação |
| `faturamento` | `ate_5k` | Faturamento mensal |
| `objetivo_principal` | `construir_autoridade` | Objetivo no Instagram |
| `instagram_gera_vendas` | `sim_pouco` | IG já gera vendas? |
| `maior_frustracao` | `sem_conversao` | Maior frustração |
| `trafego_pago` | `ate_500` | Investe em tráfego? |
| `tipo_produto_servico` | `produto_digital` | Tipo de produto |
| `nome` / `email` / `whatsapp` | texto | Form de contato (gate) |
| `post_selecionado` | objeto do post IG | Usuário escolhe 1 post p/ analisar |

---

## Endpoints (contratos de API)

### 1. `POST /api/track`
Analytics interno. Fire-and-forget, retorna 200. Sem auth.
```json
// req
{"session_id":"uuid","step":"...","step_number":1,"instagram_handle":"...","metadata":{},"utm_source":"","utm_medium":"","utm_campaign":""}
```

### 2. `GET /api/instagram?username=<handle>`  (~11s)
Faz **scraping do perfil IG**. Resposta em **base64** (contém imagens embutidas como `data:image/jpeg;base64`). Decodificado:
```json
{
  "success": true,
  "profile": {
    "username","fullName","profilePicUrl","bio",
    "followersCount","followingCount","postsCount",
    "isPrivate","isVerified","businessCategory","detectedNicho","recentPosts"
  },
  "posts": [
    { "id","imageUrl"(base64),"videoUrl"(cdn IG),"caption",
      "timestamp","likes","comments","type"(video|carousel),"permalink" }
  ]
}
```
> Traz os últimos posts (com `videoUrl` direto do CDN do Instagram) para o usuário escolher qual analisar.

### 3. `POST /api/detect-medico`
Classifica se o perfil é médico (provável branch de compliance/copy específica para saúde). Usa LLM.
```json
// req
{"username":"...","bio":"💻| Sócio @brokersbr","businessCategory":"None","isVerified":false}
// res
{"isMedico":false,"reason":"Bio menciona apenas atividade em broker/empresa..."}
```

### 4. `POST /api/transcribe`  (~6s)
Recebe `videoUrl` do post escolhido, baixa e transcreve via **Whisper**.
```json
// req
{"videoUrl":"https://scontent-...cdninstagram.com/...mp4"}
// res
{"transcription":"Tá, vem cá, chega aí...","source":"whisper"}
```

### 5. `POST /api/leads`  → 201
Cria o lead com todas as respostas do quiz. O backend **calcula `score` e `nivel_qualificacao`** automaticamente.
```json
// req: todos os campos do quiz + post_selecionado + utms
// res:
{
  "id":"24e5e616-...","nome","email","whatsapp","instagram_handle",
  "nicho","faturamento","seguidores_count","objetivo_principal",
  "maior_frustracao","trafego_pago","tipo_produto_servico","instagram_gera_vendas",
  "score": 42, "nivel_qualificacao": "potencial",
  "resultado_analise": null, "perfil_instagram": null,
  "sprinthub_lead_id": null, "sprinthub_opp_id": null,
  "created_at","updated_at"
}
```
> `score` (0–100) e `nivel_qualificacao` (ex: `potencial`) são lead scoring p/ priorização comercial. SprintHub é sincronizado depois (campos começam null).

### 6. `POST /api/analyze`  (~35s — núcleo de IA)
Gera o diagnóstico estruturado. Input = post + dados do lead + transcrição. Resposta em **base64**.
```json
// req
{ "post": {<objeto do post IG>},
  "leadData": { nicho, faturamento, objetivo_principal, instagram_gera_vendas,
                maior_frustracao, trafego_pago, tipo_produto_servico, ... },
  "transcription": "..." }
```
Estrutura da resposta (`result`):
```
score_geral: 5.2
pilares[3]:   // GATILHO DA ATENÇÃO ⚡ | CONTEÚDO NOTÁVEL 🔥 | CTA MAGNÉTICO 🎯
  { titulo, emoji, cor, nota(0-10), problemas[3], impacto, consequencia,
    excerpts[{ trecho, fonte("transcricao"), observacao, sugestao }] }
frame_shift:  { frase_principal, frase_apoio }
oportunidade: { frase_principal, frase_apoio }
resumo_estrategico: "..."
faq[4-5]:     { pergunta, resposta }   // já viés p/ "call de diagnóstico gratuita"
detalhes:     // 9 sub-scores com nota+feedback
  criativo_visual, gancho, clareza_mensagem, potencial_retencao, cta,
  posicionamento, autoridade, capacidade_desejo, potencial_conversao
// campos do schema que vêm VAZIOS nesta versão (placeholders):
pontos_fortes[], erros_principais[], recomendacoes_imediatas[],
recomendacoes_proximo_post[], call_to_action_recomendada,
cases_referencia[], antes_depois[], metricas_esperadas{}, plano_acao_7_dias[],
exemplos_gancho[], exemplos_cta[], benchmark_nicho{}
```
> O prompt do LLM força um JSON-schema grande; só parte é preenchida. Toda `sugestao`/FAQ converge para **CTA: agendar call de diagnóstico gratuita** (o produto "Método CORE").

### 7. `PATCH /api/leads/:id`
Grava o `resultado_analise` (objeto do `/api/analyze`) de volta no lead. Persiste o diagnóstico junto ao lead.

### 8. `GET /api/case-profile?username=<handle>`
Busca perfis de **cases/prova social** (cacheados) exibidos no resultado. Retorna `{profile:{profilePicUrl,bio,fullName,followersCount}, cached:true}`. Handles vistos: `lamartineposella`, `psifernandosegredo`, `dratamirismariano`, `ppmelo`, `mikelinitakino`, `veridiana_cavalheri`. Imagens estáticas em `/cases/*.jpg`.

---

## Arquitetura de replicação (resumo)

```
[SPA Next.js]
   ├─ campo @  ──debounce──▶ /api/track (landing_view)
   ├─ confirma @ ─────────▶ /api/instagram (scraper) ─▶ /api/detect-medico
   ├─ quiz 12 passos ─────▶ /api/track (quiz_step_n)
   ├─ escolhe post + form ─▶ /api/leads (cria + lead-scoring)
   │                        ├▶ /api/transcribe (Whisper no vídeo)
   │                        └▶ /api/analyze (LLM → JSON diagnóstico, 35s)
   │                              └▶ PATCH /api/leads/:id (salva resultado)
   └─ resultado ──────────▶ /api/case-profile (prova social) + /api/track(result_viewed)
                              ▼
                         CTA: call de diagnóstico gratuita (SprintHub CRM)
```

### Componentes a construir
1. **Scraper de Instagram** — perfil + últimos posts + URL de vídeo do CDN (parte mais frágil: IG bloqueia; provavelmente usa serviço/proxy de terceiros).
2. **Transcrição** — Whisper (API OpenAI ou self-hosted) baixando o `videoUrl`.
3. **Motor de análise (LLM)** — prompt que recebe transcrição + caption + perfil do lead e devolve o JSON dos 3 pilares + 9 sub-notas. Tom: identifica falhas e direciona para a call. Branch especial p/ médicos.
4. **Lead scoring** — função que mapeia respostas do quiz → `score` (0-100) e `nivel_qualificacao`.
5. **Persistência + CRM** — tabela de leads (Supabase/Postgres) + sync SprintHub.
6. **Tracking** — `/api/track` gravando cada step por `session_id` para funil de conversão.
7. **Cases/prova social** — pré-cacheados.

### Pontos de atenção
- Respostas de `/api/instagram` e `/api/analyze` vêm **base64** (provável ofuscação leve / payloads grandes com imagens inline).
- `score_geral` (analyze, escala 0-10) ≠ `score` do lead (0-100) — são dois scores distintos.
- Latências reais: instagram ~11s, transcribe ~6s, analyze ~35s → precisa de UI de "analisando..." e provavelmente streaming/polling.
