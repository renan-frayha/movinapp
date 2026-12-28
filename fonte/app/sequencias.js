// Biblioteca: cada vídeo vira um item aqui. Os movimentos ficam em movimentos.js e podem ser reaproveitados.
// modo 'tempo'   -> cada item dura "seg" segundos (por lado, quando o movimento tem dois lados)
//                   "voltas" repete a lista inteira esse número de vezes
//                   "descanso" são os segundos entre uma volta e outra
//                   item com "reps" no lugar de "seg" conta repetições (por lado) em vez de segundos
// modo 'rodadas' -> "min" minutos no total; cada item tem "reps" repetições; ao fim da lista, nova rodada
export const SEQUENCIAS = [
  { id: 'mobilidade', nome: 'Mobilidade do corpo todo', tipo: 'Mobilidade', autor: '@pedrobilibio_', url: 'https://www.instagram.com/reel/DfkGjpRsHgO/', modo: 'tempo', capa: 'lizard',
    itens: ['bounces', 'twist', 'calcanhar', 'dog', 'pump', 'lizard', 'crianca', 'pigeon', '9090'].map(m => ({ m, seg: 30 })) },
  { id: 'calistenia', nome: 'Calistenia corpo todo', tipo: 'Força e fôlego', autor: '@gorickrun', url: 'https://www.instagram.com/reel/DgdbH2huZB8/', modo: 'rodadas', min: 18, capa: 'chute-joelho',
    itens: ['chute-joelho', 'agacha-twist', 'prancha-joelho', 'agacha-panturrilha', 'avanco-toque', 'sumo-toque', 'prancha-sobe'].map(m => ({ m, reps: 14 })) },
  { id: 'jiujitsu', nome: 'Jiu-jitsu solo', tipo: 'Coordenação e condicionamento', autor: '@guy_sensei.bjj', url: 'https://www.instagram.com/reel/DfUYPMAozmY/', modo: 'tempo', capa: 'kneebelly', tatame: true,
    itens: ['gorilla', 'monkey', 'kickout', 'backroll', 'kneebelly', 'popups', 'belly', 'berimbolo', 'deck', 'flexao-lateral'].map(m => ({ m, seg: 30 })) },
  { id: 'despertar', nome: 'Despertar em 5 minutos', tipo: 'Mobilidade e energia', autor: '@falcontrainerjpa', url: 'https://www.instagram.com/reel/DeJW9qRC-GY/', modo: 'tempo', capa: 'afundo-bracos',
    itens: [['balanco', 30], ['m9090', 30], ['ondas', 60], ['afundo-diag', 15], ['apoio-giro', 30], ['deadarms', 60], ['saida-quadril', 30], ['afundo-bracos', 15]].map(([m, seg]) => ({ m, seg })) },
  { id: 'abdomen', nome: 'Abdômen em casa', tipo: 'Força', autor: '@treinecore', url: 'https://www.instagram.com/reel/DfYZZTSRFg1/', modo: 'tempo', voltas: 3, capa: 'bicicleta',
    itens: ['escaladores', 'extensao-l', 'calcanhares', 'bicicleta', 'russa', 'recolhimento'].map(m => ({ m, seg: 20 })) },
  { id: 'manha10', nome: '10 minutos toda manhã', tipo: 'Mobilidade', autor: '@roshanehru', url: 'https://www.instagram.com/reel/DgtwqiNTGhG/', modo: 'tempo', capa: 'caranguejo-alcance',
    itens: ['caranguejo-alcance', 'aberto-gira', 'dobra-v', 'v-abre', 'ponte'].map(m => ({ m, seg: 120 })) },
  { id: 'costas4', nome: '4 minutos para as costas', tipo: 'Mobilidade', autor: '@brazilcalisthenics', url: 'https://www.instagram.com/reel/Dg_KthtBSzy/', modo: 'tempo', capa: 'melhor-alongamento',
    itens: [{ m: 'melhor-alongamento', reps: 10 }, { m: 'quadril-calcanhar', reps: 15 }, { m: 'bebe-feliz', seg: 30 }, { m: 'ponta-pe', reps: 20 }] },
  { id: 'flexoes', nome: 'Parte de cima em casa', tipo: 'Força', autor: '@a_k_da_don', url: 'https://www.instagram.com/reel/Df5QmKcK_nN/', modo: 'tempo', voltas: 2, descanso: 60, capa: 'fj-frente',
    itens: ['fj-frente', 'fj-fora', 'fj-juntas', 'fj-cotovelos', 'fj-punhos-abertos', 'fj-punhos-cruzados', 'fj-punhos', 'fj-recua'].map(m => ({ m, seg: 40 })) },
  { id: 'corpo21', nome: 'Corpo todo em 21 minutos', tipo: 'Força e fôlego', autor: '@gorickrun', url: 'https://www.instagram.com/reel/DhX9iHYhUcf/', modo: 'rodadas', min: 21, capa: 'joelho-cotovelo',
    itens: [['corrida', 50], ['soldadinho', 50], ['agacha-twist', 12], ['flexao', 10], ['escaladores', 12], ['combate', 12], ['chute-lateral', 12], ['joelho-cotovelo', 12], ['sumo-polichinelo', 12], ['anjo', 12], ['desloca-toque', 12], ['meio-burpee', 12]].map(([m, reps]) => ({ m, reps })) },
  { id: 'kalari', nome: 'Mobilidade kalari', tipo: 'Coordenação e mobilidade', autor: '@surya.prathap.singh', url: 'https://www.instagram.com/reel/DhK6Sv4o5VG/', modo: 'tempo', voltas: 3, capa: 'guarda-chute',
    itens: ['cavalo-inclina', 'guarda-chute', 'serpente', 'grande-circulo'].map(m => ({ m, seg: 25 })) }
];
