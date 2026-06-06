# GitHub + Vercel — controle de push, deploy e versões (do zero)

Guia pra você ter o deploy "na palma da mão". Já deixei pronto:
- repositório git local com 2 commits
- branch `main`
- remote `origin` apontando para
  `https://github.com/brokersbrasiledu-collab/funil-diagnostico-automatico.git`

Falta só **você autenticar e dar o primeiro push** (eu não tenho suas
credenciais — e isso é proposital, pra VOCÊ controlar os pushes).

---

## Parte 1 — Conceitos em 30 segundos

- **Commit** = uma "foto" do código num momento, com mensagem. Fica no histórico.
- **Push** = enviar seus commits locais para o GitHub.
- **Vercel** observa o GitHub: **todo push na branch `main` vira um deploy de
  produção** (o site no ar). Pushes em OUTRAS branches viram *previews* (URLs de
  teste que NÃO afetam o site no ar).

Fluxo mental: `editar → commit → push → Vercel publica`.

---

## Parte 2 — O primeiro push (autenticação)

Escolha UM caminho:

### Caminho A — GitHub Desktop (GUI, recomendado pra começar)
1. Baixe em https://desktop.github.com e faça login na sua conta.
2. `File → Add Local Repository` → selecione a pasta do projeto.
3. Ele detecta os commits. Clique em **Push origin**. Pronto, subiu.
   - A autenticação acontece sozinha pelo login do app.
4. Daqui pra frente: faz mudança → o app mostra o diff → escreve a mensagem →
   **Commit to main** → **Push origin**.

### Caminho B — Terminal (mais controle)
No primeiro push o git vai pedir login. Como a URL é HTTPS, a "senha" é um
**Personal Access Token (PAT)**, não sua senha normal:
1. GitHub → seu avatar → `Settings → Developer settings → Personal access
   tokens → Tokens (classic) → Generate new token`.
2. Marque o escopo **repo**. Gere e **copie o token** (só aparece uma vez).
3. No terminal, dentro da pasta:
   ```bash
   git push -u origin main
   ```
   Usuário = `brokersbrasiledu-collab` · Senha = **cole o PAT**.
   (O macOS guarda no Keychain e não pede de novo.)

> Nunca cole o PAT em arquivos do projeto nem no chat — é uma senha.

Depois do primeiro `-u origin main`, os próximos pushes são só:
```bash
git push
```

---

## Parte 3 — Conectar à Vercel (uma vez só)

1. https://vercel.com → **Add New → Project → Import Git Repository**.
2. Autorize a Vercel a acessar sua conta GitHub e escolha o repositório.
3. Em **Environment Variables**, cadastre as 4:
   `APIFY_TOKEN`, `OPENAI_API_KEY`, `GROQ_API_KEY`, `CRM_WEBHOOK_URL`.
4. **Deploy**. Pronto — a partir daí, todo push em `main` republica sozinho.

---

## Parte 4 — Seu fluxo de trabalho do dia a dia

```bash
git status                 # o que mudou
git add -A                 # marca tudo pra commitar (ou: git add caminho/arquivo)
git commit -m "mensagem"   # tira a foto
git push                   # envia -> Vercel publica
```

Comandos úteis:
```bash
git log --oneline          # histórico de commits
git diff                   # o que mudou desde o último commit
git restore arquivo        # desfaz mudança não commitada de um arquivo
```

---

## Parte 5 — CONTROLAR quando o site no ar muda (deploy)

Você NÃO quer que todo experimento vá pro ar. Três níveis de controle:

### Nível 1 (recomendado): trabalhe em branches, suba pra `main` só quando aprovar
```bash
git checkout -b ajuste-cores      # cria e entra numa branch nova
# ...edita, commita...
git push -u origin ajuste-cores   # Vercel cria um PREVIEW (URL de teste)
```
- Você testa na URL de preview, sem mexer no site no ar.
- Gostou? Abra um **Pull Request** no GitHub e faça **Merge** para `main`
  (ou no terminal):
  ```bash
  git checkout main
  git merge ajuste-cores
  git push                         # AGORA sim vai pra produção
  ```

### Nível 2: promoção manual (controle máximo)
Na Vercel: `Project → Settings → Git`. Dá pra configurar para que pushes só
gerem **Preview** e você **promova manualmente** para produção pelo painel
(botão **Promote to Production** num deploy específico). Assim nada vai ao ar
sem você clicar.

### Nível 3: rollback instantâneo
A Vercel guarda TODOS os deploys. Se algo quebrar:
`Project → Deployments` → escolha um deploy anterior que funcionava →
**Promote / Instant Rollback**. O site volta ao estado anterior na hora,
sem precisar mexer no código.

---

## Parte 6 — Versionamento (tags e releases)

Commits são o histórico fino. **Tags** marcam versões importantes ("v1.0.0").

Padrão recomendado — **versionamento semântico** `MAJOR.MINOR.PATCH`:
- **PATCH** (v1.0.1): correção pequena.
- **MINOR** (v1.1.0): nova funcionalidade que não quebra nada.
- **MAJOR** (v2.0.0): mudança grande/que quebra compatibilidade.

Criar e publicar uma versão:
```bash
git tag -a v1.0.0 -m "Primeira versão no ar"
git push origin v1.0.0
```
Ver as versões:
```bash
git tag
```
Voltar o código pra uma versão antiga (se precisar):
```bash
git checkout v1.0.0        # inspeciona aquela versão
```

No GitHub, em **Releases**, você transforma uma tag numa "release" com notas do
que mudou — ótimo pra registrar a evolução do funil.

---

## Resumo de bolso

| Quero... | Faço |
|----------|------|
| Salvar uma mudança | `git add -A && git commit -m "..."` |
| Mandar pro GitHub (e publicar) | `git push` |
| Testar sem afetar o ar | branch nova → `git push -u origin nome` → vê preview |
| Subir pro ar de propósito | merge na `main` → `git push` |
| Site quebrou, voltar | Vercel → Deployments → **Instant Rollback** |
| Marcar uma versão | `git tag -a vX.Y.Z -m "..."` → `git push origin vX.Y.Z` |
