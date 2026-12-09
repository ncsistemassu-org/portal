# Relatório técnico — Portal NCSISTEMAS

**Data:** 9 de Dezembro de 2026
**Âmbito:** auditoria, correção e evolução do portal (Vite + React + Tailwind) e criação do backend Supabase
**Ambiente:** `C:\Users\nelso\Documents\FREELANCER_WORKS\STREAM-SERVICES\portal`
**Projeto Supabase:** `lxdzwvsorcccthethevo`

---

## 1. Resumo executivo

- O portal arrancava com **18,9 MB de vídeo** no hero e um formulário que **fingia enviar** mensagens. Hoje carrega **1,95 MB** de vídeo, tem formulário e chat **ligados a uma base de dados real**, com validação, consentimento e registo de visitantes.
- Foram criadas **3 Edge Functions** (`contact-form`, `chat`, `visitor`), **2 migrações** e **6 tabelas/vista** com RLS. Nenhuma chave secreta chega ao browser.
- Foi detetado e corrigido um **incidente de segurança**: a chave `sb_secret_…` estava no `.env` como `VITE_SUPABASE_ANON_KEY` — seria publicada no JavaScript do site.
- Ficaram **2 ações de segurança** do lado do cliente (rotação da chave e limpeza de secrets no painel) e o **commit das alterações**.

---

## 2. Ponto de partida (o que existia)

| Item | Estado inicial |
|---|---|
| Stack | Vite 5 + React 18 + TypeScript + Tailwind + shadcn/ui (base Lovable) |
| Dependências | `node_modules` ausente |
| Commits | `eceef19 Initial commit`, `16128ea` (redesign do portal) |
| Páginas | Início, Serviços, Sobre, Clientes, Blog, Contacto, Privacidade, Termos, 404 |
| Hero | vídeo `hero-video.mp4` de **18,9 MB** carregado em todas as larguras |
| Mapa | `iframe` do Google Maps dentro de um cartão com bordas |
| Clientes | grelha simples de logótipos |
| Chat | widget “Assistente” com respostas locais e transição fade de 240 ms |
| Formulário | `required` nativo + `toast` de sucesso **sem enviar nada** |
| Backend | inexistente |
| Qualidade | 3 erros de ESLint; build falhava na máquina |
| Deploy | dev server caía (EBUSY) a cada gravação atómica de ficheiro |

---

## 3. O que foi feito, por ronda

### Ronda 1 — Arranque e diagnóstico
- `npm ci` (496 pacotes), dev server em `http://localhost:8080`.
- 3 achados: vídeo de 18,9 MB, contraste fraco no mobile e um “painel vazio” em Serviços que se revelou **falso positivo** (a imagem carregava; a captura headless é que era prematura).

### Ronda 2 — Performance do hero e do CTA
- Criado `AmbientVideo`: poster sempre visível, vídeo **só ≥1024 px**, após `requestIdleCallback`, com respeito a `prefers-reduced-motion` e `saveData`/2G.
- O CTA usava **o mesmo ficheiro de 19 MB** — passou a carregar apenas quando entra em vista.
- Overlay vertical forte no mobile; `PageHero` com skeleton e fade.

### Ronda 3 — Peso, lint e watcher
- Vídeo recomprimido: **18,9 MB → 1,95 MB** (H.264 1080p, CRF 30, sem áudio, `+faststart`).
- Poster **PNG 192 KB → WebP 97 KB**.
- ESLint **3 erros → 0** (interfaces vazias e `require()` no Tailwind).
- `vite.config.ts`: watcher ignora `*.tmpdir` — fim das quedas por `EBUSY` no Windows.

### Ronda 4 — Marca, mapa e clientes
- **Logo**: varredura de luz mascarada pela forma + glow em respiração (CSS puro).
- **Mapa**: substituído o iframe por **Leaflet** com tiles Esri Gray Canvas (claro/escuro automático), full-bleed com máscara, pin pulsante, zoom próprio e créditos como texto da página.
- **Clientes**: mosaico com wash de cor por célula, trama de pontos, placa branca para os logótipos e **holofote que segue o cursor**.

### Ronda 5 — Transição do chat
- Abertura em *morph* a partir do launcher (spring, origem no canto inferior direito).
- Backdrop desfocado no mobile com *scroll lock*; mensagens e *quick replies* com entrada escalonada; typing com onda de pontos; ícone que roda ao abrir/fechar; foco devolvido ao launcher.
- Corrigido um `z-index` que punha o backdrop por cima do painel no mobile.

### Ronda 6 — Formulário e backend
- Formulário com validação por campo, `aria-invalid`, contador, honeypot, estados de envio/sucesso/erro e **envio real**.
- **Edge Functions**: `contact-form` (zod, honeypot, rate limit, email opcional por Resend) e `chat` (streaming DeepSeek, prompt com o contexto da empresa, transcrição).
- **Migração 1**: `contact_messages`, `chat_sessions`, `chat_messages` + RLS.

### Ronda 7 — Inteligência de visitantes
- **Migração 2**: `visitors`, `visitor_events`, colunas de contexto no chat, vista `visitor_overview`, RPC de visitas.
- **`visitor` function**: `session_start`, `page_view`, `chat_open`, `chat_message`, `geo_granted`, `form_start`, `cta_click`.
- **Chat**: cada turno gravado como par **A, B, C…** (`exchange_id`), com latência, página, dispositivo e quick-reply.
- **Consentimento**: banner colapsado (só “Aceitar tudo” + engrenagem) que expande para as opções finas; cookies `ncs_consent`, `ncs_vid`, `ncs_sid`.
- **Política de Privacidade** reescrita (Lei 22/11 + RGPD).
- Erro de migração (`created_at` ambíguo) corrigido e reaplicado; funções publicadas.

### Ronda 8 — Quatro pilares
- O posicionamento passou de **seis áreas** para **quatro pilares**: Desenvolvimento de Software, **NOC**, **SOC** e Infraestrutura de TI.
- Nova secção na home com cartões (painel de ilustração, chip do pilar, descrição e link), página de serviços reorganizada e rodapé alinhado.
- Âncoras semânticas: `#software`, `#noc`, `#soc`, `#infraestrutura` — usadas pela home, rodapé e respostas do assistente.
- SEO actualizado (home, OG, Twitter) e respostas do chat reescritas; *prompt* da função `chat` actualizado (deploy pendente).

---

## 4. Checklist — antes e agora

### Performance e experiência

| # | Antes | Agora |
|---|---|---|
| 1 | vídeo do hero 18,9 MB em todos os ecrãs | **1,95 MB**, só ≥1024 px, após idle |
| 2 | mesmo vídeo repetido no CTA | carrega apenas quando a secção entra em vista |
| 3 | poster PNG 192 KB | **WebP 97 KB** |
| 4 | texto sobre foto sem contraste no mobile | overlay vertical + textos `white/75–80` |
| 5 | “caixa vazia” enquanto a imagem carrega | skeleton + fade no `PageHero` |
| 6 | logo estático | varredura de luz + glow (respeita movimento reduzido) |
| 7 | mapa com moldura e aspeto datado | Leaflet full-bleed, tema claro/escuro, pin pulsante |
| 8 | grelha de clientes sem contraste | mosaico com tints, tramas e holofote no cursor |
| 9 | chat com fade de 240 ms | morph com spring, streaming, backdrop e cascata |

### Backend e dados

| # | Antes | Agora |
|---|---|---|
| 10 | formulário sem destino | `contact-form` grava em `contact_messages` + email opcional |
| 11 | chat sem memória nem registo | `chat` grava pares pergunta/resposta com `exchange_id` |
| 12 | nenhum dado de visitante | `visitors` + `visitor_events` com device, geo e UTM |
| 13 | sem consentimento | banner + 3 cookies + política de privacidade |
| 14 | sem RLS | RLS em todas as tabelas; só `service_role` escreve |
| 15 | sem vista de backoffice | `visitor_overview` + queries documentadas |

### Qualidade e segurança

| # | Antes | Agora |
|---|---|---|
| 16 | 3 erros de ESLint | **0 erros** |
| 17 | build falhava (esbuild/Defender) | build **✓** com TMP local documentado |
| 18 | dev server caía (EBUSY) | watcher ignora temporários, estável |
| 19 | chave **secreta** no `.env` do frontend | chave **anon**; bundle auditado sem segredos |
| 20 | `.env` fora do `.gitignore` | `.env*`, `supabase/.temp/` ignorados |
| 21 | seis áreas de serviço genéricas | **quatro pilares**: Software, NOC, SOC e Infraestrutura |
| 22 | âncoras `#servico-1…6` | `#software`, `#noc`, `#soc`, `#infraestrutura` |

### Os quatro pilares

| Pilar | O que cobre | Absorveu |
|---|---|---|
| **Software** | Apps e sistemas à medida, APIs, CI/CD, RPA, IA, UX/UI | Software & DevOps, UX/UI, parte de Transformação Digital |
| **NOC** | Monitorização 24/7, redes, alertas, ServiceDesk, ITIL/ITSM | Monitorização & ITSM |
| **SOC** | Auditoria, pentest, riscos, resposta a incidentes, SIEM | Segurança da Informação |
| **Infraestrutura** | Cloud, data centers, Kubernetes, backup/DR, custos | Infraestrutura & Cloud, parte de Transformação Digital |

---

## 5. Arquitetura atual

```
portal/
├─ src/
│  ├─ components/
│  │  ├─ AmbientVideo.tsx        vídeo condicionado por ecrã/rede/movimento
│  │  ├─ MapLuanda.tsx           Leaflet lazy + tiles Esri
│  │  ├─ ClientsMosaic.tsx       mosaico com holofote
│  │  ├─ ConsentBanner.tsx       consentimento colapsado + engrenagem
│  │  └─ ChatAssistant.tsx       streaming, contexto e eventos
│  ├─ lib/
│  │  ├─ edge.ts                 cliente HTTP das funções (sem SDK)
│  │  ├─ consent.ts              cookie de consentimento versionado
│  │  ├─ visitor.ts              contexto, geo, eventos, device hash
│  │  └─ contact-validation.ts   validação partilhada
│  └─ hooks/useVisitorTracking.ts page_view + session_start
└─ supabase/
   ├─ functions/{contact-form,chat,visitor}/index.ts
   ├─ functions/_shared/{http,visitor,rate-limit}.ts
   └─ migrations/{20261209120000,20261209143000}_*.sql
```

**Base de dados:** `contact_messages`, `visitors`, `visitor_events`, `chat_sessions`, `chat_messages` + vista `visitor_overview`.

**Funções publicadas:** `contact-form` (v1), `chat` (v4), `visitor` (v3) — todas `ACTIVE`.

---

## 6. Segurança e privacidade

### Incidente corrigido
O `.env` tinha `VITE_SUPABASE_ANON_KEY="sb_secret_…"` — a **chave secreta** numa variável que o Vite injeta no browser. Substituída pela chave **anon**; bundle verificado (`sb_secret: 0`, `service_role: 0`).

### Limites técnicos e legais (importante)
- **MAC address: impossível.** Nenhum navegador expõe o MAC — só uma app nativa ou o router/operador. O que registamos é `device_hash` (hash de sinais consentidos), identificado como tal na política.
- **IP:** visível apenas no servidor; guardado em claro (`CAPTURE_IP=on`) e em hash. Pode ser anonimizado com um `UPDATE`.
- **Localização precisa:** só com permissão explícita do navegador.
- **Localização aproximada por IP:** depende de `GEO_LOOKUP=on` (envia o IP ao ipapi.co) — desligado por omissão e tem de constar na política.
- **Sem consentimento**, as funções respondem `{ ok: true, stored: false }` e não gravam nada.

### Ações do cliente pendentes
1. **Rotacionar** a chave `sb_secret_HWCEC…` no dashboard (esteve em `.env`, `.env copy` e nos secrets das funções).
2. **Apagar** os secrets inúteis `MINHA_CHAVE`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` no painel de Functions (a CLI devolveu 403 nessa operação).

---

## 7. Verificação (evidências)

| Teste | Resultado |
|---|---|
| `tsc --noEmit` | 0 erros |
| `eslint .` | 0 erros (8 avisos de fast-refresh em componentes shadcn) |
| `vitest run` | 1/1 |
| `vite build` | ✓ `571,9 kB` JS · `178,2 kB` gzip · `104,8 kB` CSS |
| Vídeo mobile (500 px) | 0 bytes de vídeo; poster WebP de 97 KB |
| Vídeo desktop | 1,95 MB, `readyState 4`, reproduz |
| Formulário (envio real) | HTTP 200 → `{"ok":true,"id":"eefb54fc…"}` |
| Chat (streaming real) | HTTP 200, modelo `deepseek-flash`, `x-chat-logged: 1` |
| `visitor` | `{"ok":true,"stored":true,"eventStored":true,"visitorId":"aaaa…"}` |
| Consentimento | banner colapsado → expande → grava cookie → não reaparece |
| Bundle | `sb_secret` 0, `service_role` 0, só anon JWT |

---

## 8. Pendências e próximos passos

| # | Tarefa | Responsável |
|---|---|---|
| 1 | Rotacionar a chave `sb_secret_…` | Cliente (dashboard) |
| 2 | Limpar secrets `VITE_*` e `MINHA_CHAVE` | Cliente (dashboard) |
| 3 | Commit das 9 alterações dos quatro pilares | Cliente / equipa |
| 4 | Definir `app_metadata.role = "staff"` para ler no dashboard | Cliente |
| 5 | Decidir `GEO_LOOKUP` (IP → cidade) e publicá-lo na política | Cliente |
| 6 | Agendar retenção (ex.: `pg_cron` para limpar chat > 12 meses) | Equipa técnica |
| 7 | Apagar linhas de teste (`Teste Automático`, `Teste Portal`, visitante `aaaa…`) | Cliente |
| 8 | Deploy do frontend com as variáveis `VITE_*` | Cliente |

---

## 9. Anexo — comandos úteis

```bash
# Estado do backend
supabase migration list
supabase functions list

# Deploy
supabase db push
supabase functions deploy chat
supabase functions deploy visitor

# Backoffice
select * from public.visitor_overview order by last_seen desc limit 50;

select m.exchange_id, m.role, m.content, m.latency_ms, s.page_path
  from public.chat_messages m
  join public.chat_sessions s on s.id = m.session_id
 where s.visitor_id = 'UUID'
 order by m.created_at;

# Retenção
update public.visitors set ip = null where last_seen < now() - interval '90 days';
delete from public.chat_sessions where created_at < now() - interval '12 months';
```

---

*Documento gerado no fim da sessão de trabalho de 9 de Dezembro de 2026. As alterações desta última ronda (quatro pilares) estão no working tree — 9 ficheiros — à espera de commit. As rondas anteriores foram publicadas no commit `c70ec6f`.*
