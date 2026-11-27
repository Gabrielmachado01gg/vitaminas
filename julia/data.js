/* Conteúdo do plano alimentar (Nutricionista Suzyane Rela Moraes, CRN2 14455D).
   Tudo que o app mostra vem daqui. As mensagens de carinho no fim do arquivo podem ser editadas à vontade. */
window.PLAN = {
  chaJejum: '1 copo de água + 1 colher de chá de psyllium, em jejum, bebido na hora (ajuda a função intestinal e a constipação). Se não conseguir tudo, beba o quanto der.',
  cha: '1 xícara de chá (preferência erva-doce, gengibre e espinheira-santa) ou café',

  cafe: [
    { id: 'cafe-pao', title: 'Pão integral com creme de ricota', items: ['1 fatia de pão integral', '2 c. sopa de creme de ricota ou 2 fatias de queijo minas', '1 xícara de chá (erva-doce, gengibre ou espinheira-santa) ou café'] },
    { id: 'cafe-panqueca', title: 'Panqueca de banana e aveia', items: ['1 panqueca: 1 ovo + 1 c. sopa de aveia + 1 banana esmagada + 1 c. chá de canela em pó + 1 c. chá de linhaça', 'Misture tudo e coloque na frigideira untada', '1 xícara de chá (erva-doce, gengibre ou espinheira-santa) ou café'] },
    { id: 'cafe-iogurte', title: 'Iogurte com aveia e linhaça', items: ['1 copo de iogurte desnatado sem açúcar (200 ml)', '2 c. sopa de aveia em flocos ou 4 c. sopa de flocos de milho sem açúcar', '1 c. chá de linhaça', '1 xícara de chá (erva-doce, gengibre ou espinheira-santa) ou café'] },
    { id: 'cafe-ovos', title: 'Ovos mexidos com fruta', items: ['2 ovos mexidos com salsa picada', '1 porção de fruta + 1 c. chá de linhaça', '1 xícara de chá (erva-doce, gengibre ou espinheira-santa) ou café'] }
  ],

  carne: [
    { id: 'c1', t: '1 bife médio grelhado de gado' },
    { id: 'c2', t: '1 coxa ou sobrecoxa de frango sem pele' },
    { id: 'c3', t: '1 bife médio de peito de frango' },
    { id: 'c4', t: '4 c. sopa de carne moída (frango ou gado)' },
    { id: 'c5', t: '1 bife médio de filé de peixe' },
    { id: 'c6', t: '2 ovos não fritos + 2 claras' },
    { id: 'c7', t: '4 c. sopa de atum em água ou sardinha' },
    { id: 'c8', t: '1 pedaço médio de filé suíno grelhado ou assado' }
  ],
  carbo: [
    { id: 'b1', t: '4 c. sopa de purê de batata', pref: true },
    { id: 'b2', t: '4 c. sopa de arroz', pref: true },
    { id: 'b3', t: '2 batatas inglesas pequenas cozidas ou assadas', pref: true },
    { id: 'b4', t: '4 c. sopa de carreteiro' },
    { id: 'b5', t: '4 unidades de tortéi' },
    { id: 'b6', t: '2 pegadores de macarrão com molho' },
    { id: 'b7', t: '1 concha pequena de polenta mole' },
    { id: 'b8', t: '2 pedaços pequenos de aipim não frito' }
  ],
  leg: [
    { id: 'l1', t: 'Lentilha' },
    { id: 'l2', t: 'Grão de bico' },
    { id: 'l3', t: 'Feijão' }
  ],
  verduras: 'agrião, radicce, alface, brócolis, chicória, couve, espinafre, couve-flor, palmito, repolho, brotos, nabo, mostarda, abobrinha, berinjela, beterraba, cenoura, moranga, chuchu, vagem',
  ferro: 'salsa, brócolis, feijão preto, carne vermelha, espinafre',

  lanche: [
    { id: 'l-barrinha', title: 'Barrinha', items: ['1 unidade de barrinha (veja as opções na aba Plano)'] },
    { id: 'l-bolo', title: 'Bolo doce ou salgado caseiro', items: ['1 unidade de bolo doce ou salgado caseiro (receitas na aba Plano)'] },
    { id: 'l-iogurte', title: 'Iogurte com fruta ou aveia', items: ['1 pote de iogurte desnatado sem açúcar', '+ 1 fruta ou 2 c. sopa de aveia em flocos'] },
    { id: 'l-fruta', title: 'Fruta com ovo cozido', items: ['1 porção de fruta', '+ 1 ovo cozido'] }
  ],

  jantar: [
    { id: 'j-igual', title: 'Igual ao almoço, sem leguminosas', builder: true, items: ['Carne + carboidrato, como no almoço', 'Sem feijão, lentilha, ervilha ou grão de bico', 'Verduras e legumes à vontade, com azeite'] },
    { id: 'j-omelete', title: 'Omelete com batata ou arroz', items: ['Omelete de 2 ovos + 2 claras', 'Verduras e legumes à vontade', '4 fatias de batata cozida ou assada, ou 4 c. sopa de arroz cozido'] },
    { id: 'j-panqueca', title: 'Panqueca salgada', items: ['2 ovos + 2 c. sopa de aveia + temperos secos + sal', 'Recheio: 3 c. sopa de pastinha de frango ou atum (maionese light ou requeijão light + atum ou frango) + salsa picada'] },
    { id: 'j-pao', title: 'Pão integral com pastinha', items: ['2 fatias de pão integral', '3 c. sopa de pastinha de frango ou atum (maionese light ou requeijão light + atum ou frango)', 'Verduras e legumes à vontade'] }
  ],

  frutas: [
    ['1 fatia média de melancia', 1], ['2 ameixas'], ['1 goiaba'], ['1 laranja'], ['3 fatias de abacaxi', 1],
    ['1 fatia grande de melão', 1], ['1 banana'], ['2 figos'], ['1 maçã'], ['2 pêssegos'],
    ['1 fatia média de mamão', 1], ['1 pera'], ['1 caqui'], ['15 morangos', 1], ['1 bergamota'],
    ['10 grãos de uva'], ['10 pitangas'], ['1 lima'], ['15 amoras', 1], ['1 fatia de manga'],
    ['2 kiwis'], ['½ abacate pequeno'], ['4 c. sopa de salada de fruta']
  ],

  observacoes: [
    'Evite ultraprocessados (bolos prontos, salgadinhos, macarrão instantâneo): têm muito açúcar, sal, gordura, corante, aromatizante e conservante.',
    'Limite os processados (compotas e conservas) por causa do sal e do açúcar.',
    'Comida de verdade e pouco processada ajuda a imunidade, o controle de doenças autoimunes e a prevenção de doenças do coração.',
    'Respeite a fome e a saciedade: se não tiver fome, tudo bem não comer ou comer pouco.',
    'Coma verduras, legumes e frutas todos os dias. Higienize bem, inclusive as frutas que vão com casca.',
    'Troque refinados (pão, farinha e arroz brancos, massas) por integrais: têm mais fibras e dão mais saciedade.',
    'Evite carboidratos simples: doces em geral, açúcar branco ou mascavo, mel, pudim, chocolate, tortas, sorvetes, refrigerantes e comidas muito gordurosas (pastel, hambúrguer, biscoito recheado).',
    'Pratique atividade física: melhora a glicose, o colesterol, os triglicerídeos, a tensão nervosa, o sono e a pressão.'
  ],
  destaques: [
    'Ingerir diariamente sementes, aveia e psyllium.',
    'Proibido: salame, copa, mortadela, peito de peru, presunto, linguiça.',
    'Não misturar fontes de ferro e fontes de cálcio.'
  ],

  receitas: [
    { t: 'Bolinhos de frango', ing: '400 g de peito de frango cozido desfiado, 2 ovos, 2 colheres de sopa de leite de coco ou iogurte sem sabor, 1 colher de chá de sal, tempero verde à vontade, 6 colheres de sopa de farinha de aveia.', prep: 'Pré-aqueça o forno a 180 °C. Coloque o frango e os demais ingredientes num recipiente e misture. Se estiver muito seco, adicione leite de coco. Faça bolinhas e coloque numa forma untada. Leve ao forno por 25 minutos ou até dourar.' },
    { t: 'Bolinho de atum', ing: '1 xícara de farinha de aveia, ½ xícara de polvilho azedo, ½ xícara de amido de milho, 1 colher de sopa de fermento químico, 1/3 de xícara de óleo, 2 latas de atum em água (descarte a água), 2 colheres de sopa de orégano, 2 ovos.', prep: 'Misture os ingredientes secos e reserve. Misture os molhados e depois adicione a mistura dos secos. Coloque a massa em forminhas de silicone e leve ao forno a 250 °C por 35 minutos ou até dourar.' },
    { t: '“Sorvete” de frutas', ing: '2 bananas congeladas picadas + 1 copo de frutas vermelhas, leite de coco ou iogurte (pouco, até ficar cremoso).', prep: 'Bata as frutas congeladas no liquidificador até ficar cremoso. Adicione um pouco de leite de coco e bata de novo.' },
    { t: 'Bolo de aveia com maçã', ing: '2 ovos, 1 xícara de açúcar mascavo, ½ xícara de óleo, 2 xícaras de farinha de aveia, 3 maçãs descascadas (guarde as cascas) e cortadas em cubos, 1 colher de sopa de fermento químico.', prep: 'Bata no liquidificador as cascas das maçãs, os ovos, o açúcar e o óleo. Acrescente aos poucos a farinha de aveia e o fermento. Em um recipiente, coloque essa mistura e adicione as maçãs. Com o forno pré-aquecido a 180 °C, unte uma forma pequena e despeje a mistura. Asse por 25 a 30 minutos.' },
    { t: 'Overnight oats (mingau de aveia frio)', ing: '15 c. sopa de aveia em flocos, 3 c. sopa de leite em pó desnatado, 2 c. sopa de cacau em pó 50% (ou 1 c. sopa de cacau 100% + 1 c. sopa de açúcar), 3 c. sopa de chia, 3 c. sopa de psyllium, leite de coco ou leite líquido para completar o pote.', prep: 'Misture todos os ingredientes. Divida em 5 potes pequenos (vidro ou plástico), cerca de 3 c. sopa em cada. Adicione 100 ml de leite em cada, misture e leve à geladeira. Espere 5 h para hidratar ou até virar mingau.' }
  ],

  produtos: [
    ['Barrinhas e lanches', ['&Joy Nuts clássica', 'Banana Brasil Nuts (castanhas, amendoim e sementes)', 'Tribos Orgânicos cacau (Mãe Terra)', 'Magic Toast integral (Lev)']],
    ['Queijos e cremes', ['Queijo minas frescal (Santa Clara)', 'Creme de ricota original (Tirolez)', 'Queijo tipo quark (Lac Lélo)']],
    ['Proteínas e farinhas', ['Peito de frango cozido desfiado (Nat), 400 g', 'Carne moída de frango (Aro Serra), 500 g', 'Mistura de aveia para panqueca e waffle (Oats Up, Naturale)']]
  ],

  /* Desafios: não são cobranças, são marcas que mostram que ela está seguindo o plano.
     "kind: slip" = conta dias seguidos sem o deslize. */
  desafios: [
    { id: 'carbo', slip: 'carbo', titulo: 'Um carboidrato por vez', dica: 'Almoço e jantar com só uma porção de carboidrato, sem juntar.', botao: 'Juntei carboidratos' },
    { id: 'fc', slip: 'fc', titulo: 'Ferro e cálcio separados', dica: 'Ferro: salsa, brócolis, feijão preto, carne vermelha, espinafre. Não junte com leite, queijo ou iogurte.', botao: 'Juntei ferro e cálcio' },
    { id: 'prib', slip: 'prib', titulo: 'Sem embutidos', dica: 'Salame, copa, mortadela, peito de peru, presunto, linguiça.', botao: 'Comi embutido' },
    { id: 'ultra', slip: 'ultra', titulo: 'Sem doces e ultraprocessados', dica: 'Doces, refrigerante, salgadinho, biscoito recheado, comida muito gordurosa.', botao: 'Comi doce ou ultraprocessado' },
    { id: 'mov', slip: 'mov', titulo: 'Me mexer um pouco', dica: 'Qualquer atividade física no dia já conta.', botao: 'Não fiz exercício' },
    { id: 'agua', titulo: 'Água em dia', dica: 'Copo em jejum + 3 vezes 500 ml.' },
    { id: 'dia', titulo: 'Dia completo', dica: 'Todas as refeições, água e itens do dia marcados.' }
  ],
  marcos: [3, 5, 7, 10, 14, 21, 30],

  /* Mensagens do Gabriel. Edite, apague ou acrescente. */
  amor: [
    'Você está indo muito bem, minha linda. Eu te amo e tenho muito orgulho de você.',
    'Cada escolha sua conta. Continue assim, meu amor. Eu te amo.',
    'Olha só o que você conquistou! Seu cuidado com você me deixa tão orgulhoso. Eu te amo, minha linda.',
    'Devagar e sempre, você chega lá. Estou aqui torcendo por você. Te amo.',
    'Não é sobre ser perfeita, é sobre continuar. E você continua. Eu te amo.',
    'A Júlia de amanhã agradece pelo que você fez hoje. Eu te amo, minha linda.',
    'Mais um desafio vencido! Você é incrível, e eu te amo demais.',
    'Cuidar de você é uma forma de amor. Continue, meu amor. Estou sempre contigo.'
  ],
  escorregou: [
    'Tudo bem, acontece com todo mundo. Amanhã é um novo dia e eu estou contigo. Te amo.',
    'Sem culpa, minha linda. Um deslize não apaga tudo o que você já fez. Eu te amo.',
    'O importante é voltar pro seu caminho, e você sempre volta. Te amo.'
  ]
};
