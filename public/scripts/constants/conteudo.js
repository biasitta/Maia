/** Conteúdo dos módulos informativos (RF21, RF22, RF23) e das páginas legais (RF29). */
const AVISO_GERAL =
  'Informação geral e educativa. Não substitui a orientação de um(a) advogado(a), da Defensoria Pública ou de um profissional de saúde.';

export const CONTEUDOS = Object.freeze({
  '/direitos-maternos': {
    titulo: 'Direitos maternos',
    resumo: 'O que a lei garante a gestantes e mães trabalhadoras no Brasil.',
    aviso: AVISO_GERAL,
    secoes: [
      { titulo: 'Estabilidade no emprego', texto: 'A gestante tem estabilidade desde a confirmação da gravidez até cinco meses após o parto (ADCT, art. 10, II, b). A dispensa sem justa causa nesse período pode ser contestada.' },
      { titulo: 'Licença-maternidade', texto: 'São 120 dias de licença com salário (CLT, art. 392), podendo chegar a 180 dias quando a empresa participa do programa Empresa Cidadã. A licença pode começar até 28 dias antes do parto.' },
      { titulo: 'Consultas e exames', texto: 'A CLT garante dispensa do trabalho, sem desconto no salário, para pelo menos seis consultas médicas e demais exames do pré-natal (art. 392, § 4º, II).' },
      { titulo: 'Mudança de função', texto: 'Se a função oferecer risco à gestação, a trabalhadora pode pedir transferência temporária de função, com retorno ao cargo anterior depois (art. 392, § 4º, I).' },
      { titulo: 'Amamentação', texto: 'Até os seis meses do bebê, a mãe tem direito a dois descansos de 30 minutos por dia para amamentar (art. 396). O prazo pode ser ampliado por indicação médica.' },
      { titulo: 'Acompanhante no parto', texto: 'A lei garante à parturiente um acompanhante de sua escolha durante o trabalho de parto, o parto e o pós-parto imediato (Lei 11.108/2005).' },
      { titulo: 'Salário-maternidade', texto: 'Contribuintes do INSS, incluindo autônomas e MEI em dia com as contribuições, podem solicitar o salário-maternidade pelo Meu INSS ou pelo telefone 135.' },
      { titulo: 'Discriminação', texto: 'É proibido exigir teste ou atestado de gravidez na admissão ou na permanência no emprego (Lei 9.029/1995).' }
    ]
  },
  '/abandono-paterno': {
    titulo: 'Abandono paterno',
    resumo: 'Caminhos para buscar apoio, reconhecimento de paternidade e pensão.',
    aviso: AVISO_GERAL,
    secoes: [
      { titulo: 'Você não está sozinha', texto: 'Muitas mães enfrentam essa situação. Procurar ajuda é um direito seu e do seu filho, e não depende de ter dinheiro para pagar advogado.' },
      { titulo: 'Reconhecimento de paternidade', texto: 'Se o pai não registrou a criança, a mãe pode registrar apenas com o seu nome e indicar o suposto pai no cartório. O Ministério Público ou a Defensoria Pública podem seguir com o processo (Lei 8.560/1992).' },
      { titulo: 'Alimentos gravídicos', texto: 'Durante a gestação, a mulher pode pedir ao suposto pai ajuda com despesas da gravidez, como alimentação, consultas e exames (Lei 11.804/2008).' },
      { titulo: 'Pensão alimentícia', texto: 'Ambos os pais devem sustentar os filhos. O valor considera a necessidade da criança e a possibilidade de quem paga. O pedido pode ser feito gratuitamente na Defensoria Pública.' },
      { titulo: 'Onde buscar ajuda gratuita', texto: 'Defensoria Pública do seu estado, Núcleos de Prática Jurídica de universidades e o CRAS da sua cidade, que orienta sobre benefícios sociais.' },
      { titulo: 'Cuidado emocional', texto: 'O abandono pesa. Conversar com alguém de confiança, com a rede de apoio da plataforma ou com um profissional de saúde mental ajuda a atravessar esse momento.' },
      { titulo: 'Em situação de violência', texto: 'Ligue 180 (Central de Atendimento à Mulher) ou 190 em caso de risco imediato.' }
    ]
  },
  '/bem-estar': {
    titulo: 'Guia de bem-estar',
    resumo: 'Saúde mental e autocuidado na gestação e no pós-parto.',
    aviso: 'Este guia não faz diagnóstico. Se algo preocupar você, converse com seu médico ou procure a unidade de saúde mais próxima.',
    secoes: [
      { titulo: 'Oscilações de humor são comuns', texto: 'Nos primeiros dias após o parto, tristeza e choro fácil são frequentes e costumam melhorar em até duas semanas.' },
      { titulo: 'Quando procurar ajuda', texto: 'Se a tristeza, a ansiedade ou o desânimo durarem mais de duas semanas, atrapalharem o cuidado com você ou com o bebê, ou vierem com pensamentos de se machucar, busque ajuda. Pode ser depressão pós-parto, que tem tratamento.' },
      { titulo: 'Se você está em sofrimento agora', texto: 'Ligue 188 (Centro de Valorização da Vida, 24 horas, gratuito) ou procure a UPA, o SAMU (192) ou o CAPS da sua cidade.' },
      { titulo: 'Sono e descanso', texto: 'Sempre que possível, descanse quando o bebê dormir e peça ajuda para dividir as noites. Dormir pouco intensifica a ansiedade.' },
      { titulo: 'Alimentação e movimento', texto: 'Refeições regulares, boa hidratação e caminhadas leves, quando liberadas pelo seu médico, ajudam o humor e a energia.' },
      { titulo: 'Pequenos momentos para você', texto: 'Dez minutos de respiração lenta, um banho sem pressa ou uma conversa com uma amiga contam. Use o diário emocional para acompanhar como você se sente.' },
      { titulo: 'Aceite apoio', texto: 'Dividir tarefas com a família e com sua rede de apoio não é fraqueza. Cuidar de você também é cuidar do seu bebê.' }
    ]
  },
  '/privacidade': {
    titulo: 'Política de privacidade',
    resumo: 'Como a Mmaia Brasil trata seus dados pessoais, conforme a LGPD (Lei 13.709/2018).',
    aviso: 'Versão para revisão jurídica antes da publicação oficial.',
    secoes: [
      { titulo: 'Dados que coletamos', texto: 'Apenas o necessário: nome, e-mail, telefone, data de nascimento, fase da gestação e registros que você mesma escolhe fazer, como o diário emocional. Dados de saúde são dados sensíveis e só são tratados com o seu consentimento.' },
      { titulo: 'Para que usamos', texto: 'Para prestar o serviço: agendar consultas, permitir o contato com profissionais, mostrar a rede de apoio e enviar avisos importantes da conta.' },
      { titulo: 'Quem acessa', texto: 'Profissionais veem apenas informações das consultas que realizam com você. Contatos de apoio têm acesso somente de leitura, e apenas ao que você autoriza.' },
      { titulo: 'Segurança', texto: 'Senhas são armazenadas com criptografia (hash) e o acesso é controlado por perfil.' },
      { titulo: 'Seus direitos', texto: 'Você pode confirmar o tratamento, acessar, corrigir, pedir a exclusão dos seus dados e revogar o consentimento a qualquer momento, pelo seu perfil ou pelo contato do encarregado de dados.' },
      { titulo: 'Contato do encarregado (DPO)', texto: 'Informe aqui o e-mail oficial do encarregado antes de publicar.' }
    ]
  },
  '/termos': {
    titulo: 'Termos de uso',
    resumo: 'Regras básicas para usar a plataforma com segurança.',
    aviso: 'Versão para revisão jurídica antes da publicação oficial.',
    secoes: [
      { titulo: 'Sobre a plataforma', texto: 'A Mmaia Brasil oferece informação, acolhimento e ferramentas de acompanhamento. Ela não substitui atendimento médico de urgência.' },
      { titulo: 'Emergências', texto: 'Em emergência, ligue 192 (SAMU) ou 190, ou vá à unidade de saúde mais próxima.' },
      { titulo: 'Uso responsável', texto: 'Respeite as outras usuárias no mural. Conteúdo ofensivo ou que exponha terceiros pode ser removido.' },
      { titulo: 'Sua conta', texto: 'Mantenha sua senha em segurança. Você pode excluir sua conta e seus dados quando quiser.' }
    ]
  }
});
