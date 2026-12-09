# Backend Supabase â€” formulÃ¡rio e assistente

Duas Edge Functions (Deno) e as tabelas que lhes dÃ£o suporte. O site fala com
elas por HTTP simples, com a chave `anon`; todas as escritas usam o
`service_role` dentro da funÃ§Ã£o. **A chave `service_role` nunca sai do servidor.**

```
supabase/
â”œâ”€ functions/
â”‚  â”œâ”€ _shared/           helpers de CORS, rate limit e IP
â”‚  â”œâ”€ contact-form/      recebe o formulÃ¡rio, grava e (opcional) envia email
â”‚  â””â”€ chat/              assistente com streaming + transcriÃ§Ã£o
â””â”€ migrations/
   â””â”€ 20261209120000_contact_and_chat.sql
```

## 1. PrÃ©-requisitos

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
NinguÃ©m escreve directamente: sÃ³ a `service_role` dentro das funÃ§Ãµes. A equipa
lÃª no Table Editor se o JWT tiver `app_metadata.role = "staff"`.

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

`SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` sÃ£o injectados
automaticamente pelo runtime â€” nÃ£o Ã© preciso defini-los.

Todas as variÃ¡veis sÃ£o opcionais excepto `AI_API_KEY` (sem ela o chat responde
`503` e o widget cai nas respostas locais). `RESEND_API_KEY` + `NOTIFY_EMAIL`
sÃ³ servem para receber um email por cada formulÃ¡rio.

## 4. Publicar

```bash
supabase functions deploy contact-form
supabase functions deploy chat
```

As funÃ§Ãµes ficam em:

```
https://SEU_PROJECT.supabase.co/functions/v1/contact-form
https://SEU_PROJECT.supabase.co/functions/v1/chat
```

## 5. Ligar o site

Criar `.env` na raiz do projeto (jÃ¡ estÃ¡ no `.gitignore`):

```dotenv
VITE_SUPABASE_URL="https://SEU_PROJECT.supabase.co"
VITE_SUPABASE_ANON_KEY="eyJhbGciOi..."
```

Reiniciar o `npm run dev` / refazer o build. Sem estas variÃ¡veis o formulÃ¡rio
mostra uma mensagem de indisponibilidade e o chat usa as respostas locais â€” o
site continua navegÃ¡vel.

## 6. Testar

```bash
# FormulÃ¡rio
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
  -d '{"messages":[{"role":"user","content":"Que serviÃ§os tÃªm para cloud?"}]}'
```

Esperado: `{"ok":true,"id":"..."}` no formulÃ¡rio e uma sequÃªncia de linhas
`data: {...}` no chat.

## 7. Notas de operaÃ§Ã£o

- **verify_jwt**: as funÃ§Ãµes exigem o `anon key` como `Bearer` (comportamento
  por omissÃ£o). Se preferir chamÃ¡-las sem JWT, faÃ§a
  `supabase functions deploy contact-form --no-verify-jwt` â€” nÃ£o recomendado.
- **CORS**: allow-list por `ALLOWED_ORIGINS`. Em produÃ§Ã£o, remova o
  `http://localhost:8080` da lista.
- **Rate limit**: em memÃ³ria, 5 pedidos/min no formulÃ¡rio e 25/min no chat, por
  IP. Ã‰ protecÃ§Ã£o contra rajadas num isolado; o limite real Ã© a validaÃ§Ã£o do
  schema, o honeypot e o RLS.
- **Chat**: qualquer API compatÃ­vel com OpenAI serve â€” basta trocar
  `AI_BASE_URL`/`AI_MODEL` (DeepSeek, OpenAI, Groq, Together, Ollamaâ€¦).
  `CHAT_LOG=off` desliga a gravaÃ§Ã£o das transcriÃ§Ãµes.
- **Email**: o envio Ã© best-effort; se o Resend falhar, a mensagem jÃ¡ estÃ¡ no
  banco e o utilizador vÃª sucesso. O erro fica nos logs da funÃ§Ã£o.
- **LGPD/GDPR**: guardamos apenas `ip_hash` (SHA-256 truncado), nunca o IP em
  claro. Defina uma polÃ­tica de retenÃ§Ã£o para as transcriÃ§Ãµes do chat.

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
