// Biblioteca: cada vídeo vira um item aqui. Os movimentos ficam em movimentos.js e podem ser reaproveitados.
// modo 'tempo'   -> cada item dura "seg" segundos (por lado, quando o movimento tem dois lados)
//                   "voltas" repete a lista inteira esse número de vezes
//                   "descanso" são os segundos entre uma volta e outra
//                   "pausa" são os segundos para trocar de exercício (metade disso, no máximo 5, para trocar de lado)
//                   "ref" é o que o autor pede em repetições; o app só informa, quem conta é a pessoa
export const SEQUENCIAS = [
  { id: 'mobilidade', nome: 'Mobilidade do corpo todo', tipo: 'Mobilidade', autor: '@pedrobilibio_', url: 'https://www.instagram.com/reel/DfkGjpRsHgO/', modo: 'tempo', capa: 'lizard',
    itens: ['bounces', 'twist', 'calcanhar', 'dog', 'pump', 'lizard', 'crianca', 'pigeon', '9090'].map(m => ({ m, seg: 30 })) },
  { id: 'calistenia', nome: 'Calistenia corpo todo', tipo: 'Força e fôlego', autor: '@gorickrun', url: 'https://www.instagram.com/reel/DgdbH2huZB8/', modo: 'tempo', voltas: 3, pausa: 10, ref: 'No vídeo, são 14 repetições de cada, em rodadas, por 18 minutos.', capa: 'chute-joelho',
    itens: ['chute-joelho', 'agacha-twist', 'prancha-joelho', 'agacha-panturrilha', 'avanco-toque', 'sumo-toque', 'prancha-sobe'].map(m => ({ m, seg: 40 })) },
  { id: 'jiujitsu', nome: 'Jiu-jitsu solo', tipo: 'Coordenação e condicionamento', autor: '@guy_sensei.bjj', url: 'https://www.instagram.com/reel/DfUYPMAozmY/', modo: 'tempo', capa: 'kneebelly', tatame: true,
    itens: ['gorilla', 'monkey', 'kickout', 'backroll', 'kneebelly', 'popups', 'belly', 'berimbolo', 'deck', 'flexao-lateral'].map(m => ({ m, seg: 30 })) },
  { id: 'despertar', nome: 'Despertar em 5 minutos', tipo: 'Mobilidade e energia', autor: '@falcontrainerjpa', url: 'https://www.instagram.com/reel/DeJW9qRC-GY/', modo: 'tempo', capa: 'afundo-bracos',
    itens: [['balanco', 30], ['m9090', 30], ['ondas', 60], ['afundo-diag', 15], ['apoio-giro', 30], ['deadarms', 60], ['saida-quadril', 30], ['afundo-bracos', 15]].map(([m, seg]) => ({ m, seg })) },
  { id: 'abdomen', nome: 'Abdômen em casa', tipo: 'Força', autor: '@treinecore', url: 'https://www.instagram.com/reel/DfYZZTSRFg1/', modo: 'tempo', voltas: 3, capa: 'bicicleta',
    itens: ['escaladores', 'extensao-l', 'calcanhares', 'bicicleta', 'russa', 'recolhimento'].map(m => ({ m, seg: 20 })) },
  { id: 'manha10', nome: '10 minutos toda manhã', tipo: 'Mobilidade', autor: '@roshanehru', url: 'https://www.instagram.com/reel/DgtwqiNTGhG/', modo: 'tempo', capa: 'caranguejo-alcance',
    itens: ['caranguejo-alcance', 'aberto-gira', 'dobra-v', 'v-abre', 'ponte'].map(m => ({ m, seg: 120 })) },
  { id: 'costas4', nome: '4 minutos para as costas', tipo: 'Mobilidade', autor: '@brazilcalisthenics', url: 'https://www.instagram.com/reel/Dg_KthtBSzy/', modo: 'tempo', pausa: 10, ref: 'No vídeo, são 10 alongamentos por lado, 15 elevações de quadril, 30 segundos de bebê feliz e 20 subidas na ponta do pé.', capa: 'melhor-alongamento',
    itens: [{ m: 'melhor-alongamento', seg: 40 }, { m: 'quadril-calcanhar', seg: 40 }, { m: 'bebe-feliz', seg: 30 }, { m: 'ponta-pe', seg: 40 }] },
  { id: 'flexoes', nome: 'Parte de cima em casa', tipo: 'Força', autor: '@a_k_da_don', url: 'https://www.instagram.com/reel/Df5QmKcK_nN/', modo: 'tempo', voltas: 2, descanso: 60, capa: 'fj-frente',
    itens: ['fj-frente', 'fj-fora', 'fj-juntas', 'fj-cotovelos', 'fj-punhos-abertos', 'fj-punhos-cruzados', 'fj-punhos', 'fj-recua'].map(m => ({ m, seg: 40 })) },
  { id: 'corpo21', nome: 'Corpo todo em 21 minutos', tipo: 'Força e fôlego', autor: '@gorickrun', url: 'https://www.instagram.com/reel/DhX9iHYhUcf/', modo: 'tempo', voltas: 3, pausa: 10, ref: 'No vídeo, são 50 repetições nos dois primeiros, 10 flexões e 12 repetições nos outros, em rodadas, por 21 minutos.', capa: 'joelho-cotovelo',
    itens: ['corrida', 'soldadinho', 'agacha-twist', 'flexao', 'escaladores', 'combate', 'chute-lateral', 'joelho-cotovelo', 'sumo-polichinelo', 'anjo', 'desloca-toque', 'meio-burpee'].map(m => ({ m, seg: m === 'combate' ? 15 : 25 })) },
  { id: 'kalari', nome: 'Mobilidade kalari', tipo: 'Coordenação e mobilidade', autor: '@surya.prathap.singh', url: 'https://www.instagram.com/reel/DhK6Sv4o5VG/', modo: 'tempo', voltas: 3, capa: 'guarda-chute',
    itens: ['cavalo-inclina', 'guarda-chute', 'serpente', 'grande-circulo'].map(m => ({ m, seg: 25 })) }
];
