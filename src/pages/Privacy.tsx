import { LegalPage } from "@/components/LegalPage";
import { site } from "@/data/content";

const sections = [
  {
    title: "1. Quem é o responsável",
    body: [
      `O responsável pelo tratamento é a ${site.legalName}, com sede em ${site.location}. Para qualquer questão sobre esta política ou sobre os seus dados, escreva para ${site.email}.`,
      "Tratamos dados pessoais ao abrigo da Lei n.º 22/11, de 17 de Junho (Lei da Protecção de Dados Pessoais de Angola) e, para visitantes na União Europeia, do Regulamento Geral sobre a Protecção de Dados (RGPD).",
    ],
  },
  {
    title: "2. Que dados recolhemos",
    body: [
      "Dados que nos fornece: nome, email, telefone e o conteúdo da mensagem no formulário de contacto.",
      "Conversas no assistente virtual: as perguntas que escreve, as respostas geradas e a data/hora de cada troca, para podermos melhorar o atendimento e dar seguimento comercial.",
      "Dados técnicos do dispositivo: endereço IP, tipo de navegador e sistema, idioma, fuso horário, resolução do ecrã e identificador do dispositivo (hash).",
      "Dados de navegação: páginas visitadas, origem da visita (referrer e parâmetros de campanha) e interacções com botões e formulários.",
      "Localização: coordenadas precisas apenas se autorizar no seu navegador; localização aproximada (cidade/país) derivada do IP, quando essa função está activa.",
    ],
  },
  {
    title: "3. O que não recolhemos",
    body: [
      "Não recolhemos o endereço MAC do seu equipamento. Esse identificador pertence à camada de rede e nenhum navegador o expõe a um site — só uma aplicação nativa instalada ou os registos do router/operador teriam acesso a ele.",
      "Não recolhemos palavras-passe, dados de cartão bancária, contactos, ficheiros ou qualquer conteúdo do seu dispositivo.",
    ],
  },
  {
    title: "4. Cookies que utilizamos",
    body: [
      "ncs_consent (essencial, 180 dias): guarda a sua decisão sobre cookies, para não voltar a perguntar.",
      "ncs_sid (essencial, sessão): identifica a sessão de navegação para agregar as páginas vistas no mesmo período.",
      "ncs_vid (análise, 365 dias, só com consentimento): identificador aleatório do visitante, que permite reconhecer visitas recorrentes sem o identificar pelo nome.",
      "Pode alterar ou retirar o consentimento a qualquer momento em «Preferências de cookies», no rodapé do site. Se recusar cookies de análise, ncs_vid e ncs_sid são eliminados.",
    ],
  },
  {
    title: "5. Finalidades e fundamentos legais",
    body: [
      "Responder a pedidos de contacto e preparar propostas — execução de diligências pré-contratuais e consentimento.",
      "Registar conversas do assistente e dados de navegação para melhorar o serviço e a experiência do site — consentimento, que pode retirar quando quiser.",
      "Segurança, prevenção de abuso e limitação de envios automatizados — interesse legítimo na protecção da nossa infraestrutura.",
    ],
  },
  {
    title: "6. Com quem partilhamos",
    body: [
      "Supabase (base de dados e funções, União Europeia) — armazenamento dos pedidos, conversas e eventos.",
      "Fornecedor de modelos de linguagem (API compatível com OpenAI) — processa o texto da conversa para gerar a resposta. Não enviamos nome, email nem telefone nesse pedido.",
      "Resend (quando configurado) — envio do email interno de notificação de novos pedidos.",
      "Esri / OpenStreetMap — fornecimento das imagens do mapa na página de contacto.",
      "Não vendemos dados pessoais nem os partilhamos para publicidade de terceiros.",
    ],
  },
  {
    title: "7. Durante quanto tempo guardamos",
    body: [
      "Pedidos de contacto: 24 meses após o último contacto, salvo obrigação legal ou relação contratual em curso.",
      "Conversas do assistente virtual e eventos de navegação: 12 meses.",
      "O endereço IP em claro pode ser removido a qualquer momento, mantendo-se apenas o hash para contagens agregadas.",
      "Pode pedir a eliminação antecipada através do contacto indicado no ponto 1.",
    ],
  },
  {
    title: "8. Segurança",
    body: [
      "Os dados são guardados em tabelas com Row Level Security: a chave pública do site não consegue ler nem escrever diretamente. As escritas passam por funções no servidor, com validação e limite de pedidos.",
      "O acesso no backoffice exige autenticação e a função de equipa (staff).",
    ],
  },
  {
    title: "9. Os seus direitos",
    body: [
      "Pode pedir acesso, rectificação, eliminação, limitação ou oposição ao tratamento, bem como retirar o consentimento, escrevendo para " +
        site.email +
        ".",
      "Tem também o direito de apresentar reclamação à Agência de Protecção de Dados (APD) de Angola.",
      "Respondemos no prazo máximo de 30 dias.",
    ],
  },
  {
    title: "10. Alterações a esta política",
    body: [
      "A NCSISTEMAS pode actualizar esta Política de Privacidade. A versão em vigor é sempre a publicada nesta página, com a respectiva data de actualização.",
    ],
  },
];

const Privacy = () => (
  <LegalPage
    title="Política de Privacidade"
    description="Saiba que dados a NCSISTEMAS recolhe, para quê, durante quanto tempo e como exercer os seus direitos."
    updated="Dezembro de 2026"
    sections={sections}
  />
);

export default Privacy;
