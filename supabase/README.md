# Backend Supabase — formulário e assistente

Duas Edge Functions (Deno) e as tabelas que lhes dão suporte. O site fala com
elas por HTTP simples, com a chave `anon`; todas as escritas usam o
`service_role` dentro da função. **A chave `service_role` nunca sai do servidor.**

```
supabase/
├─ functions/
│  ├─ _shared/           helpers de CORS, rate limit e IP
│  ├─ contact-form/      recebe o formulário, grava e (opcional) envia email
│  └─ chat/              assistente com streaming + transcrição
└─ migrations/
   └─ 20261209120000_contact_and_chat.sql
```

## 1. Pré-requisitos

```bash
npm install -g supabase        # ou: brew install supabase/tap/supabase
supabase login
supabase link --project-ref SEU_PROJECT_REF
```

## 2. Criar as tabelas

```bash
supabase db push
```

Cria `contact_messages`, `chat_sessions` e `chat_messages`, com RLS ligado.
Ninguém escreve directamente: só a `service_role` dentro das funções. A equipa
lê no Table Editor se o JWT tiver `app_metadata.role = "staff"`.

## 3. Configurar os segredos

```bash
supabase secrets set \
  AI_API_KEY="sk-..." \
  AI_BASE_URL="https://api.deepseek.com/v1" \
  AI_MODEL="deepseek-chat" \
  AI_MAX_TOKENS="450" \
  ALLOWED_ORIGINS="https://ncsistemas.it.ao,https://www.ncsistemas.it.ao,http://localhost:8080" \
  NOTIFY_EMAIL="comercial@ncsistemas.ao" \
  RESEND_API_KEY="re_..." \
  NOTIFY_FROM="NCSISTEMAS <no-reply@ncsistemas.it.ao>"
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` são injectados
automaticamente pelo runtime — não é preciso defini-los.

Todas as variáveis são opcionais excepto `AI_API_KEY` (sem ela o chat responde
`503` e o widget cai nas respostas locais). `RESEND_API_KEY` + `NOTIFY_EMAIL`
só servem para receber um email por cada formulário.

## 4. Publicar

```bash
supabase functions deploy contact-form
supabase functions deploy chat
```

As funções ficam em:

```
https://SEU_PROJECT.supabase.co/functions/v1/contact-form
https://SEU_PROJECT.supabase.co/functions/v1/chat
```

## 5. Ligar o site

Criar `.env` na raiz do projeto (já está no `.gitignore`):

```dotenv
VITE_SUPABASE_URL="https://SEU_PROJECT.supabase.co"
VITE_SUPABASE_ANON_KEY="eyJhbGciOi..."
```

Reiniciar o `npm run dev` / refazer o build. Sem estas variáveis o formulário
mostra uma mensagem de indisponibilidade e o chat usa as respostas locais — o
site continua navegável.

## 6. Testar

```bash
# Formulário
curl -i -X POST "https://SEU_PROJECT.supabase.co/functions/v1/contact-form" \
  -H "Authorization: Bearer $ANON_KEY" \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana","email":"ana@empresa.ao","message":"Quero saber mais sobre cloud."}'

# Chat (streaming SSE)
curl -N -X POST "https://SEU_PROJECT.supabase.co/functions/v1/chat" \
  -H "Authorization: Bearer $ANON_KEY" \
  -H "apikey: $ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Que serviços têm para cloud?"}]}'
```

Esperado: `{"ok":true,"id":"..."}` no formulário e uma sequência de linhas
`data: {...}` no chat.

## 7. Notas de operação

- **verify_jwt**: as funções exigem o `anon key` como `Bearer` (comportamento
  por omissão). Se preferir chamá-las sem JWT, faça
  `supabase functions deploy contact-form --no-verify-jwt` — não recomendado.
- **CORS**: allow-list por `ALLOWED_ORIGINS`. Em produção, remova o
  `http://localhost:8080` da lista.
- **Rate limit**: em memória, 5 pedidos/min no formulário e 25/min no chat, por
  IP. É protecção contra rajadas num isolado; o limite real é a validação do
  schema, o honeypot e o RLS.
- **Chat**: qualquer API compatível com OpenAI serve — basta trocar
  `AI_BASE_URL`/`AI_MODEL` (DeepSeek, OpenAI, Groq, Together, Ollama…).
  `CHAT_LOG=off` desliga a gravação das transcrições.
- **Email**: o envio é best-effort; se o Resend falhar, a mensagem já está no
  banco e o utilizador vê sucesso. O erro fica nos logs da função.
- **LGPD/GDPR**: guardamos apenas `ip_hash` (SHA-256 truncado), nunca o IP em
  claro. Defina uma política de retenção para as transcrições do chat.

---

---

## Inteligência de visitantes (consentida)

### O que é recolhido

| Dado | Como | Onde fica |
|---|---|---|
| Páginas e cliques | função `visitor` (`page_view`, `cta_click`, …) | `visitor_events` |
| Dispositivo (UA, plataforma, idioma, fuso, ecrã, hash) | browser ? `context.device` | `visitors` |
| IP | cabeçalho `x-forwarded-for` no servidor | `visitors.ip` (claro) + `ip_hash` |
| Localização aproximada | opcional, `GEO_LOOKUP=on` (ipapi.co) | `visitors.city/country/lat/lng` |
| Localização precisa | `navigator.geolocation` após consentimento | `visitors.latitude/longitude/accuracy_m` |
| Conversa do chat | função `chat`, por turno | `chat_messages` com `exchange_id` |
| Contexto da sessão de chat | página, dispositivo, geo | `chat_sessions.context` |

**MAC address: não existe.** Nenhum navegador expõe o MAC — é um identificador de camada 2, visível apenas para a aplicação nativa ou para o router/operador. O campo `visitors.device_hash` é um hash de sinais consentidos e **não** é o MAC.

### Consentimento

- `ncs_consent` (essencial, 180 dias) guarda a decisão do visitante.
- `ncs_vid` (análise, 365 dias) só é criado com consentimento; é apagado se o visitante recusar.
- `ncs_sid` (sessão) vive em `sessionStorage` e identifica a visita.
- Sem consentimento de análise, as funções respondem `{ ok: true, stored: false }` e não gravam nada.

### Segredos adicionais

```bash
supabase secrets set CAPTURE_IP=on GEO_LOOKUP=off CHAT_LOG=on
```

- `CAPTURE_IP=on` (por omissão): grava o IP em claro. `off` grava apenas o hash.
- `GEO_LOOKUP=on`: traduz IP ? cidade/país via ipapi.co (envia o IP a terceiros — declare isso na política).
- `CHAT_LOG=off`: deixa de gravar transcrições.

### Ordem de deploy (importante)

```bash
supabase db push                 # 1. cria visitors, visitor_events e as colunas novas
supabase functions deploy chat   # 2. chat passa a gravar contexto e turnos
supabase functions deploy visitor
```

Se as funções forem publicadas antes da migração, o chat continua a responder mas não grava contexto (as escritas falham em silêncio, por desenho).

### Backoffice

```sql
-- Últimos visitantes com contagem de eventos e mensagens
select * from public.visitor_overview order by last_seen desc limit 50;

-- Conversa completa de um visitante, em pares A/B/C
select m.exchange_id, m.role, m.content, m.latency_ms, m.created_at, s.page_path
  from public.chat_messages m
  join public.chat_sessions s on s.id = m.session_id
 where s.visitor_id = 'COLOQUE-O-UUID'
 order by m.created_at;

-- Retenção: anonimizar IPs com mais de 90 dias
update public.visitors set ip = null where last_seen < now() - interval '90 days';

-- Retenção: apagar conversas com mais de 12 meses
delete from public.chat_sessions where created_at < now() - interval '12 months';
```

### Estado do deploy

- Migrações `20261209120000` e `20261209143000` aplicadas no projeto (`supabase migration list`).
- Funções `contact-form`, `chat` e `visitor` publicadas.
- O banner começa colapsado (só “Aceitar tudo”); a engrenagem revela as opções finas.
- Ao aceitar, o primeiro `session_start` + `page_view` são enviados de imediato — não é preciso navegar.

---

## CORS e deploy na Vercel

As três funções (`contact-form`, `chat`, `visitor`) calculam
`Access-Control-Allow-Origin` assim:

| `ALLOWED_ORIGINS` | Comportamento |
|---|---|
| ausente/vazio | `*` — evita que um secret em falta derrube o formulário |
| `*` | `*` |
| lista exacta | devolve a origem quando coincide |
| globs (`https://*.vercel.app`) | devolve a origem quando coincide |
| origem fora da lista | **sem** header (o browser bloqueia) + log `cors_origin_blocked` |

Uma origem bloqueada nunca recebe um header vazio — é um valor inválido que o
browser rejeita com "Failed to fetch". Com lista configurada, a política é
estrita.

Lista em uso neste projecto:

```
https://ncsistemas.it.ao,https://www.ncsistemas.it.ao,https://*.vercel.app,http://localhost:8080,http://localhost:4173
```

### Vercel — checklist

1. **Environment Variables** (Production e Preview): `VITE_SUPABASE_URL` e
   `VITE_SUPABASE_ANON_KEY`. As variáveis `VITE_*` são embutidas no build —
   depois de as criar é preciso **Redeploy sem cache**.
2. Confirme no browser que um `OPTIONS` para
   `https://SEU-PROJETO.supabase.co/functions/v1/visitor` devolve `204` com
   `Access-Control-Allow-Origin`.
3. Se aparecer "Sem ligação ao servidor", a consola do browser mostra a causa
   real em `[contact-form] pedido falhou`.
---

## Arquitectura de API: modo directo vs proxy

| Modo | Quando é usado | Caminho | Chaves no browser |
|---|---|---|---|
| **Directo** | desenvolvimento local, hosting estático | `https://PROJ.supabase.co/functions/v1/*` | anon (pública) |
| **Proxy** | Vercel em produção sem `VITE_SUPABASE_*` | `/api/contact`, `/api/chat`, `/api/visitor` | **nenhuma** |

O proxy vive em `api/` (Vercel Edge Functions) e encaminha para as Edge Functions
do Supabase com `SUPABASE_URL` + `SUPABASE_ANON_KEY` **do servidor**. Vantagens:

- sem CORS (mesma origem);
- nenhuma chave no bundle;
- trocar de projecto Supabase não exige rebuild do frontend;
- o chat mantém o streaming SSE (a resposta é encaminhada em bruto).

### Variáveis na Vercel

| Nome | Onde | Para quê |
|---|---|---|
| `SUPABASE_URL` | Environment Variables | proxy |
| `SUPABASE_ANON_KEY` | Environment Variables | proxy |

Já **não** é necessário `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` em produção.
Se preferir o modo directo, mantenha as `VITE_*` e faça o rebuild.

### Diagnóstico

```bash
curl -i https://SEU-DOMINIO/api/health
# 200 {"ok":true,"backendConfigured":true,...}
# 503 {"ok":false,...} → faltam variáveis no servidor
```

### Rotas do site (SPA)

`vercel.json` inclui o rewrite necessário para `/contacto`, `/servicos`, etc.
Sem ele, um refresh nessas rotas devolve 404 da Vercel.

### Testar localmente

O proxy não corre no `vite dev` (é uma função da Vercel). Para testar o bundle
de produção com proxy, sirva `dist/` e monte os handlers — foi assim que a
verificação foi feita nesta sessão.
---

## Modelo de IA do chat: grátis primeiro, DeepSeek como reserva

A função `chat` fala com qualquer endpoint **OpenAI-compatible**
(`POST {base}/chat/completions`, `stream: true`). Vários provedores podem estar
configurados ao mesmo tempo: a função tenta-os em sequência até um responder,
e devolve `x-ai-provider` com o que respondeu.

Ordem padrão (só entram os que tiverem chave):

| # | Provedor | Variáveis | Modelo por omissão | Custo |
|---|---|---|---|---|
| 1 | **Groq** | `GROQ_API_KEY`, `GROQ_MODEL` | `llama-3.3-70b-versatile` | free tier |
| 2 | **Gemini** | `GEMINI_API_KEY`, `GEMINI_MODEL` | `gemini-2.0-flash` | free tier |
| 3 | **OpenRouter** | `OPENROUTER_API_KEY`, `OPENROUTER_MODEL` | `deepseek/deepseek-chat-v3-0324:free` | modelos `:free` |
| 4 | **DeepSeek** | `AI_API_KEY` (ou `DEEPSEEK_API_KEY`), `AI_MODEL`, `AI_BASE_URL` | `deepseek-chat` | pago, barato |
| 5 | **Ollama** | `OLLAMA_BASE_URL`, `OLLAMA_MODEL` | `llama3.2` | local, grátis |

`AI_PROVIDER_ORDER` reordena a lista (ex.: `deepseek,groq`). Sem qualquer chave,
a função responde `503 not_configured`; se todos falharem, `502` com a lista de
falhas (`providers`).

### Receita rápida: começar grátis

1. Crie uma chave em https://console.groq.com/keys (não pede cartão).
2. No Supabase:

```bash
supabase secrets set GROQ_API_KEY="gsk_..." GROQ_MODEL="llama-3.3-70b-versatile"
supabase functions deploy chat
```

3. Confirme:

```bash
curl -i -X POST "https://SEU-PROJETO.supabase.co/functions/v1/chat" \
  -H "Authorization: Bearer $ANON" -H "apikey: $ANON" \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Quais são os vossos pilares?"}]}'
# cabeçalho esperado: x-ai-provider: groq
```

Para acrescentar Gemini como segundo (também grátis), basta definir
`GEMINI_API_KEY` — o fallback é automático. O rate-limit da função (por IP) e o
limite de 450 tokens protegem contra abuso dos free tiers.