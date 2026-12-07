import { LegalPage } from "@/components/LegalPage";
import { site } from "@/data/content";

const sections = [
  {
    title: "1. Objecto",
    body: [
      "Os presentes Termos de Uso regulam o acesso e a utilização do website da NCSISTEMAS. Ao navegar neste site, o utilizador aceita as condições aqui descritas.",
    ],
  },
  {
    title: "2. Utilização do website",
    body: [
      "O website tem carácter informativo e institucional. O utilizador compromete-se a utilizá-lo de forma lícita, abstendo-se de qualquer conduta que possa comprometer a segurança, a integridade ou o normal funcionamento do site.",
    ],
  },
  {
    title: "3. Propriedade intelectual",
    body: [
      "Todos os conteúdos, marcas, logótipos, textos, imagens e elementos gráficos presentes neste website são propriedade da NCSISTEMAS ou de terceiros que autorizaram a sua utilização, sendo protegidos pela legislação aplicável.",
      "A reprodução, distribuição ou utilização dos conteúdos sem autorização prévia e escrita é proibida.",
    ],
  },
  {
    title: "4. Informação e propostas",
    body: [
      "A informação disponibilizada no website não constitui, por si só, uma proposta contratual. Qualquer relação comercial é estabelecida mediante proposta e acordo escrito entre a NCSISTEMAS e o cliente.",
    ],
  },
  {
    title: "5. Limitação de responsabilidade",
    body: [
      "A NCSISTEMAS procura manter a informação do website actualizada e correcta, mas não garante a ausência de erros ou omissões. Não nos responsabilizamos por danos resultantes da utilização ou da impossibilidade de utilização do site.",
    ],
  },
  {
    title: "6. Ligações externas",
    body: [
      "O website pode conter ligações para sites de terceiros. A NCSISTEMAS não controla nem se responsabiliza pelos conteúdos ou pelas práticas de privacidade desses sites.",
    ],
  },
  {
    title: "7. Contacto",
    body: [`Para qualquer questão relacionada com estes Termos de Uso, contacte-nos através de ${site.email}.`],
  },
];

const Terms = () => (
  <LegalPage
    title="Termos de Uso"
    description="Condições de acesso e utilização do website da NCSISTEMAS."
    updated="Dezembro de 2026"
    sections={sections}
  />
);

export default Terms;
