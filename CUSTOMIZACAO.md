# Guia de Customização do Funil

Tudo que é "variável" (específico de nicho/marca) e onde mudar. Itens em ordem
de impacto. Edite o arquivo indicado, salve, e a Vercel republica sozinha
(ver seção de GitHub no README).

---

## 1. Perguntas do quiz → [`app/quiz-config.ts`](app/quiz-config.ts)
O quiz inteiro é dado. Cada pergunta tem `field` (chave salva no lead),
`pergunta` (texto) e `options[]` (`value` = slug salvo, `label` = texto na tela).

- Adicionar/remover perguntas: edite o array `QUIZ`.
- Trocar opções: mexa em `options`.
- ⚠️ Se mudar um `field` ou um `value` que entra no **score**, atualize também
  o `lib/scoring.ts` (item 3) — eles precisam bater.

## 2. Textos/copy do funil → [`app/page.tsx`](app/page.tsx)
Toda a copy das telas: headline da landing, subtítulos, textos dos botões,
mensagens da tela de análise ("Analisando seu gancho...", etc.), pergunta de
confirmação do perfil, labels do formulário de contato.

## 3. Lead scoring (régua de qualificação) → [`lib/scoring.ts`](lib/scoring.ts)
- `POINTS`: quantos pontos cada resposta vale.
- Bônus por seguidores: função `seguidoresBonus`.
- Faixas frio/potencial/quente: os thresholds `>= 70` e `>= 40`.
- O `breakdown` (quais respostas formaram o score) é gerado automaticamente e
  vai no webhook.

## 4. Detecção de nicho ("detect-medico") → [`app/api/detect-medico/route.ts`](app/api/detect-medico/route.ts) + [`lib/prompts.ts`](lib/prompts.ts)
**Veja a explicação completa na seção "Sobre o detect-medico" abaixo.** Resumo:
classifica se o perfil é de um segmento específico para adaptar copy/compliance.
Você vai trocar pelo SEU segmento ou remover.

## 5. O "cérebro" da IA (prompt + 3 pilares + tom) → [`lib/prompts.ts`](lib/prompts.ts)
- `ANALYZE_SYSTEM`: define os 3 pilares, o tom, e o direcionamento para a call.
  É AQUI que você adapta a análise para a linguagem do seu nicho.
- `analyzeUser`: o que é enviado para a IA (dados do lead + post + transcrição).
- Os nomes/emojis/cores dos pilares (⚡/🔥/🎯) também saem daqui.

## 6. Tela de resultado → [`app/ResultView.tsx`](app/ResultView.tsx)
- `DETALHE_LABELS`: nomes legíveis das 9 sub-notas.
- Seção de cases, FAQ e **o CTA final** (texto + link do WhatsApp).
- Cores do score: função `scoreColor`.

## 7. CTA final / link de conversão → [`app/ResultView.tsx`](app/ResultView.tsx) (bloco `ctaFinal`)
Hoje aponta para um `wa.me`. Troque pelo seu link real (Calendly, WhatsApp,
typebot, etc.).

## 8. Cases de prova social → [`lib/cases.ts`](lib/cases.ts) + `public/cases/`
- `CASES`: nome, bio, resultado e caminho da foto de cada case.
- Coloque as imagens em `public/cases/` (ex.: `public/cases/joao.jpg`).

## 9. Branding (cores, visual) → [`app/globals.css`](app/globals.css)
No topo, o bloco `:root` define a paleta: `--brand`, `--brand2`, `--bg`,
`--card`, etc. Mude essas variáveis e o tema inteiro acompanha.

## 10. SEO / título da aba / favicon → [`app/layout.tsx`](app/layout.tsx)
`metadata.title` e `metadata.description`. (Favicon: coloque `app/icon.png`.)

## 11. Campos enviados ao webhook → [`lib/leadPayload.ts`](lib/leadPayload.ts)
A função `buildLeadPayload` monta o JSON que vai pro CRM. Adicione/renomeie
campos aqui se o seu CRM precisar de nomes específicos.

---

## Sobre o "detect-medico" — por que existe, como funciona, como adaptar

### O que é
Uma chamada de IA ([`/api/detect-medico`](app/api/detect-medico/route.ts)) que
recebe `{username, bio, businessCategory, isVerified}` e devolve
`{isMedico: boolean, reason: string}`. Roda em segundo plano logo depois que o
perfil é carregado (não trava o funil).

### Por que o original (Core Studio) tem isso
O Core Studio mira fortemente **profissionais de saúde** (médicos, dentistas,
psicólogos...). Detectar isso serve para 3 coisas:

1. **Compliance / publicidade médica:** no Brasil, conteúdo de saúde tem regras
   mais rígidas (CFM/CRM, Meta Ads). A copy do diagnóstico precisa evitar
   promessas de resultado clínico. Sabendo que é médico, dá pra suavizar o tom.
2. **Personalização da análise:** os exemplos, ganchos e CTAs ideais para um
   médico são diferentes dos de um e-commerce. A flag permite trocar o
   "sotaque" do diagnóstico.
3. **Roteamento comercial:** leads de saúde podem ir para uma oferta/vendedor
   específico (segmentação no CRM).

> Na sua sessão capturada o resultado foi `isMedico:false` ("bio menciona broker/
> empresa, sem indício de saúde") — ou seja, o seu perfil já caía no fluxo
> "genérico".

### Suas 3 opções
- **(A) Remover** — se o seu nicho não precisa de ramificação. Apaga a rota, a
  chamada no `page.tsx` e o prompt. Funil fica mais simples e barato (1 chamada
  de IA a menos por lead).
- **(B) Repurposar para o SEU segmento** — ex.: `detect-medico` vira
  `detect-{seu-nicho}` que identifica um subgrupo seu (ex.: "é infoprodutor?",
  "é e-commerce?", "é advogado?") para adaptar copy/score/roteamento.
- **(C) Manter como classificador genérico de nicho** — em vez de booleano,
  retornar o nicho detectado e usar para enriquecer o lead/analisar melhor.

**Me diga qual é o seu nicho** que eu já reescrevo o detect-X (ou removo), o
quiz, o prompt dos pilares e os cases na linguagem certa de uma vez.
