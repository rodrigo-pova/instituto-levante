# Guia de Implantação — Cloudflare Pages, Sveltia CMS Additions e Domínio (`institutolevante.org.br`)

Este documento descreve o passo a passo completo para colocar o site institucional do **Instituto Levante** em produção usando **Cloudflare Pages** (plano gratuito com largura de banda ilimitada), **Sveltia CMS** autenticado via **Sveltia CMS Additions** (Cloudflare Worker externo) e **Resend** para entrega de formulários por e-mail.

---

## Visão Geral da Infraestrutura

```text
[Visitante / Editor]
       │
       ▼
[Cloudflare DNS + CDN (institutolevante.org.br)]
       ├── Páginas Estáticas (dist/*) ────────────► Astro 7 SSG (PT-BR & EN-US)
       ├── Painel CMS (/admin/*) ─────────────────► Sveltia CMS ──► Sveltia CMS Additions Worker ──► GitHub API
       └── Formulários (/api/forms/contato, /parcerias) ► Cloudflare Pages Function ──► Resend API
```

- **Custo mensal recorrente de hospedagem:** **R$ 0,00** (Cloudflare Pages/Workers Free + GitHub Free + Resend Free até 3.000 e-mails/mês).
- **Manutenção:** Zero servidores para atualizar — a autenticação do `/admin` é gerenciada pelo worker do **Sveltia CMS Additions** configurado em `public/admin/config.yml`.

---

## Passo 1 — Configurar o Sveltia CMS Additions (para o `/admin`)

O painel em `/admin` usa o worker externo do **Sveltia CMS Additions** (`auth_type: additions`), sem depender de funções OAuth neste repositório:

1. Faça o deploy do worker **Sveltia CMS Additions** na Cloudflare e cadastre os editores autorizados e o acesso ao repositório `rodrigo-pova/instituto-levante`.
2. Verifique em `public/admin/config.yml` se os campos `backend.repo`, `backend.auth_type` e `backend.base_url` apontam para o repositório e para a URL do seu worker:
   ```yaml
   backend:
     name: github
     repo: rodrigo-pova/instituto-levante
     branch: main
     auth_type: additions
     base_url: https://sveltia-cms-additions.rodrigopova94.workers.dev
   ```

---

## Passo 2 — Criar o Projeto no Cloudflare Pages

1. Acesse o painel da [Cloudflare](https://dash.cloudflare.com/) e vá em **Compute (Workers & Pages) → Create → Pages → Connect to Git**.
2. Autorize o GitHub e selecione o repositório `instituto-levante`.
3. Configure os parâmetros de build:
   - **Project name:** `instituto-levante`
   - **Production branch:** `main`
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Em **Environment variables (Build)**, confirme que a versão do Node é `22` (o arquivo `.nvmrc` na raiz já define `22`, mas você também pode definir `NODE_VERSION = 22`).
5. Clique em **Save and Deploy**.

---

## Passo 3 — Configurar as Variáveis de Ambiente (Runtime / Functions)

No painel do projeto dentro do Cloudflare Pages, acesse **Settings → Environment variables** e adicione as seguintes variáveis (tanto para **Production** quanto para **Preview**):

| Variável             | Tipo                   | Descrição / Exemplo                                                                                                        |
| -------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`           | Texto (Build)          | URL pública definitiva do site (ex.: `https://institutolevante.org.br`) para canonical URLs, sitemap, RSS e `robots.txt`   |
| `RESEND_API_KEY`     | Secret (Criptografado) | Chave de API do Resend (`re_...`) para envio de e-mails dos formulários                                                    |
| `NOTIFICATION_EMAIL` | Texto (Opcional)       | E-mail de destino dos alertas (padrão automático: `contato@institutolevante.org.br` e `parcerias@institutolevante.org.br`) |
| `FROM_EMAIL`         | Texto (Opcional)       | Remetente verificado no Resend (padrão: `Instituto Levante <notificacoes@institutolevante.org.br>`)                        |

> Após salvar as variáveis de ambiente, faça um novo deploy (**Deployments → Retry deployment**) para que as Pages Functions carreguem os valores.

---

## Passo 4 — Configurar o Resend para os Formulários

Os formulários de **Contato** (`/api/forms/contato`) e **Parcerias** (`/api/forms/parcerias`) contam com proteção anti-spam via campo _honeypot_ (`bot-field`) e redirecionam imediatamente o visitante para as páginas de agradecimento (`/contato/obrigado/`, `/parceiros/obrigado/` e equivalentes em inglês).

Para receber os dados preenchidos por e-mail:

1. Crie uma conta gratuita em [resend.com](https://resend.com/).
2. Em **Domains → Add Domain**, adicione `institutolevante.org.br` e crie os registros DNS (`DKIM` / `SPF`) no painel de DNS da Cloudflare.
3. Em **API Keys → Create API Key**, gere uma chave com permissão de envio (`Sending access`) e salve-a na variável `RESEND_API_KEY` do Cloudflare Pages (Passo 3).

---

## Passo 5 — Apontar o Domínio `institutolevante.org.br` e Ativar Analytics

1. No projeto do Cloudflare Pages, vá em **Custom domains → Set up a custom domain**.
2. Digite `institutolevante.org.br` (e opcionalmente `www.institutolevante.org.br`).
3. Se a zona DNS do domínio já estiver na Cloudflare (com os servidores NS do Registro.br apontados para a Cloudflare), os registros `CNAME` e o certificado SSL/TLS serão configurados com 1 clique.
4. Para ativar estatísticas de acesso gratuitas e sem cookies de rastreamento:
   - No menu lateral do Cloudflare Pages, vá em **Metrics / Web Analytics** e clique em **Enable Web Analytics** para o site `institutolevante.org.br`.
   - Opcionalmente, caso utilize **Umami** ou **Plausible**, basta definir `PUBLIC_UMAMI_WEBSITE_ID` ou `PUBLIC_PLAUSIBLE_DOMAIN` nas variáveis de ambiente — todos os botões de conversão (`pix-copy-key`, `pix-copy-code`, `donate-benfeitoria`, `partner-lead-submit`, `media-kit-download`, `contact-submit`) já possuem atributos `data-track` prontos.
