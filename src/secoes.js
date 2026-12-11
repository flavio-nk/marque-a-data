// Seções prontas do editor: grupos de blocos já montados, com textos que mudam conforme o tipo de evento.
// Cada seção devolve blocos sem id nem posição (o editor coloca no lugar escolhido).

const T = (map, kind) => (map[kind] != null ? map[kind] : map._);

const PROG = {
  casamento: '16h Cerimônia | Local da cerimônia\n17h30 Recepção\n19h Jantar\n21h Festa',
  aniversario: '20h Recepção\n21h Jantar\n22h30 Parabéns\n23h Festa',
  infantil: '15h Chegada e brincadeiras\n16h30 Lanche\n17h30 Parabéns',
  cha: '15h Recepção\n16h Brincadeiras\n17h Abertura dos presentes',
  formatura: '19h Colação de grau | Local da cerimônia\n22h Baile',
  corporativo: '9h Credenciamento\n9h30 Abertura\n12h Almoço\n14h Palestras\n17h Encerramento',
  confraternizacao: '19h30 Chegada\n20h Jantar\n21h30 Amigo secreto',
  religioso: '10h Celebração | Local da celebração\n12h Almoço',
  _: '19h Recepção\n20h Início\n22h Encerramento'
};
const TRAJE = {
  casamento: 'Esporte fino. Pedimos que evite branco e tons muito claros.',
  aniversario: 'Esporte fino.',
  infantil: 'Roupa confortável para brincar. Fantasia é bem-vinda!',
  cha: 'Traje livre e confortável.',
  formatura: 'Traje de gala.',
  corporativo: 'Traje social.',
  confraternizacao: 'Traje casual.',
  religioso: 'Traje social.',
  _: 'Traje livre.'
};
const PRES_TIT = { cha: 'Lista de presentes e fraldas', confraternizacao: 'Amigo secreto', _: 'Lista de presentes' };
const PRES = {
  casamento: 'Sua presença é o nosso maior presente. Se quiser nos presentear, preparamos uma lista com carinho.',
  aniversario: 'Sua presença é o melhor presente! Se quiser me presentear, deixei algumas sugestões.',
  infantil: 'Se quiser presentear, a criança usa roupa tamanho __ e calçado número __.',
  cha: 'Sugestão: fraldas tamanho P ou M, ou um item da nossa lista.',
  formatura: 'Se quiser presentear, deixamos algumas sugestões.',
  confraternizacao: 'Valor sugerido: R$ __. Traga o presente embrulhado, com o nome de quem você tirou.',
  _: 'Se quiser presentear, deixamos algumas sugestões.'
};
const FAQ = {
  casamento: 'Posso levar acompanhante?\nO convite vale para as pessoas indicadas no seu nome.\n\nCrianças são bem-vindas?\nSim! Haverá um espaço para elas.\n\nTem estacionamento?\nSim, no próprio local.',
  infantil: 'Os pais podem ficar?\nClaro! Haverá um espaço para os adultos.\n\nPrecisa levar algo?\nSó a alegria e uma roupa confortável.\n\nTem estacionamento?\nSim, no próprio local.',
  corporativo: 'Preciso me inscrever?\nSim, confirme a presença por este convite.\n\nHaverá certificado?\nSim, enviado por e-mail após o evento.\n\nTem estacionamento?\nSim, no próprio local.',
  _: 'Posso levar acompanhante?\nO convite vale para as pessoas indicadas no seu nome.\n\nAté quando confirmo a presença?\nAté a data indicada na página de confirmação.\n\nTem estacionamento?\nSim, no próprio local.'
};

export const SECOES = [
  {
    key: 'programacao', label: 'Programação', desc: 'Título e linha do tempo com os horários',
    icon: 'M8 5h12M8 12h12M8 19h12M4 4v16M4 5h.01M4 12h.01M4 19h.01',
    blocks: (k) => [{ type: 'titulo', text: 'Programação' }, { type: 'programacao', text: T(PROG, k) }]
  },
  {
    key: 'traje', label: 'Traje', desc: 'Título e o traje sugerido',
    icon: 'M8 3 4 6l2 4 2-1v12h8V9l2 1 2-4-4-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3Z',
    blocks: (k) => [{ type: 'titulo', text: 'Traje' }, { type: 'texto', text: T(TRAJE, k) }]
  },
  {
    key: 'presentes', label: 'Presentes', desc: 'Título, recado e botão para a lista',
    icon: 'M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9S10 4 7.5 4 5 7 7 8s5 1 5 1Zm0 0s2-5 4.5-5S19 7 17 8s-5 1-5 1Z',
    blocks: (k) => [{ type: 'titulo', text: T(PRES_TIT, k) }, { type: 'texto', text: T(PRES, k) }]
      .concat(k === 'confraternizacao' ? [] : [{ type: 'botao', text: 'Ver a lista', action: 'link', dest: '' }])
  },
  {
    key: 'hospedagem', label: 'Hospedagem', desc: 'Título, dica para quem vem de fora e botão do hotel',
    icon: 'M3 18V8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 11.5a1.5 1.5 0 1 0 0-.01',
    blocks: () => [
      { type: 'titulo', text: 'Hospedagem' },
      { type: 'texto', text: 'Para quem vem de fora, indicamos hotéis perto do local. Ao reservar, informe que é convidado do evento.' },
      { type: 'botao', text: 'Ver o hotel', action: 'link', dest: '' }
    ]
  },
  {
    key: 'galeria', label: 'Galeria', desc: 'Título e galeria de fotos em carrossel',
    icon: 'M3 7h13v12H3zM7 7V4h14v12h-5M3 15l4-4 4 4 2-2 3 3',
    blocks: (k) => [{ type: 'titulo', text: k === 'casamento' ? 'Nossa história em fotos' : 'Galeria' }, { type: 'galeria', gstyle: 'carrossel', items: [] }]
  },
  {
    key: 'faq', label: 'Perguntas frequentes', desc: 'Título e as dúvidas mais comuns, com respostas',
    icon: 'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z',
    blocks: (k) => [{ type: 'titulo', text: 'Perguntas frequentes' }, { type: 'texto', text: T(FAQ, k) }]
  }
];

// sugestões por tipo de evento (as outras aparecem em "Outras seções")
export const SUGERIDAS = {
  casamento: ['programacao', 'traje', 'presentes', 'hospedagem', 'galeria', 'faq'],
  aniversario: ['programacao', 'traje', 'presentes', 'galeria', 'faq'],
  infantil: ['programacao', 'presentes', 'galeria', 'faq'],
  cha: ['presentes', 'programacao', 'galeria', 'faq'],
  formatura: ['programacao', 'traje', 'hospedagem', 'galeria', 'faq'],
  corporativo: ['programacao', 'traje', 'hospedagem', 'faq'],
  confraternizacao: ['programacao', 'presentes', 'traje', 'galeria', 'faq'],
  religioso: ['programacao', 'traje', 'galeria', 'faq'],
  _: ['programacao', 'traje', 'presentes', 'galeria', 'faq', 'hospedagem']
};

export function secoesPara(kind) {
  const sug = SUGERIDAS[kind] || SUGERIDAS._;
  const byKey = {};
  SECOES.forEach((s) => { byKey[s.key] = s; });
  return {
    sugeridas: sug.map((k) => byKey[k]).filter(Boolean),
    outras: SECOES.filter((s) => sug.indexOf(s.key) === -1)
  };
}
