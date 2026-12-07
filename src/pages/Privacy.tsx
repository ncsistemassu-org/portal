import { LegalPage } from "@/components/LegalPage";
import { site } from "@/data/content";

const sections = [
  {
    title: "1. Compromisso com a privacidade",
    body: [
      "A NCSISTEMAS respeita a privacidade de todos os visitantes do seu website. Esta política descreve que informações podem ser recolhidas, como são utilizadas e que direitos assistem aos titulares dos dados.",
    ],
  },
  {
    title: "2. Informações que recolhemos",
    body: [
      "Recolhemos apenas as informações que nos fornece voluntariamente através do formulário de contacto, como o nome, endereço de email, número de telefone e o conteúdo da mensagem.",
      "Podem também ser recolhidos dados técnicos anónimos, como o tipo de navegador e páginas visitadas, com o objectivo de melhorar a experiência de navegação.",
    ],
  },
  {
    title: "3. Finalidade do tratamento",
    body: [
      "Os dados fornecidos são utilizados exclusivamente para responder a pedidos de informação, preparar propostas comerciais e manter comunicação relacionada com os serviços solicitados.",
      "Não vendemos nem partilhamos os seus dados pessoais com terceiros para fins de marketing.",
    ],
  },
  {
    title: "4. Conservação e segurança",
    body: [
      "Aplicamos medidas técnicas e organizativas adequadas para proteger os dados contra acesso não autorizado, perda ou alteração. Os dados são conservados apenas pelo período necessário à finalidade para que foram recolhidos.",
    ],
  },
  {
    title: "5. Os seus direitos",
    body: [
      "Pode solicitar, a qualquer momento, o acesso, a correcção ou a eliminação dos seus dados pessoais, bem como retirar o consentimento para o seu tratamento.",
      `Para exercer estes direitos, contacte-nos através de ${site.email}.`,
    ],
  },
  {
    title: "6. Alterações a esta política",
    body: [
      "A NCSISTEMAS pode actualizar esta Política de Privacidade periodicamente. A versão em vigor é sempre a publicada nesta página, com a respectiva data de actualização.",
    ],
  },
];

const Privacy = () => (
  <LegalPage
    title="Política de Privacidade"
    description="Saiba como a NCSISTEMAS recolhe, utiliza e protege os seus dados pessoais."
    updated="Dezembro de 2026"
    sections={sections}
  />
);

export default Privacy;
