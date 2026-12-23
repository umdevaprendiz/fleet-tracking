/** As regras citadas aqui (gravidades e prazos) são as do README do projeto. */
export type Topic = {
  id: 'position' | 'speed' | 'areas' | 'stop' | 'signal' | 'data' | 'lifecycle' | 'history'
  answer: string
  detail: string
  facts: string[]
}

export const TOPICS: Topic[] = [
  {
    id: 'position',
    answer: 'No mapa, atualizado a cada leitura recebida.',
    detail:
      'Cada caminhão envia latitude, longitude e velocidade. A última posição de cada um fica guardada no Redis, então o sistema responde na hora sobre a frota inteira e também sobre quem está perto de um ponto. O mapa recebe a novidade por WebSocket, sem recarregar a página.',
    facts: [
      'Latitude, longitude e velocidade de cada veículo',
      'Busca por raio: quem está perto daqui',
      'Situação: rodando, em espera, parado ou sem sinal',
    ],
  },
  {
    id: 'speed',
    answer: 'O aviso abre na hora e guarda o pico e a duração.',
    detail:
      'Cada veículo pode ter o próprio limite, e quem não tem segue o limite padrão. Uma área do mapa também pode ter o dela, como uma zona escolar. O aviso registra o limite, a maior velocidade atingida, quanto tempo durou e onde foi.',
    facts: ['Até 20% acima do limite: atenção', 'Mais de 20% acima: crítico', 'Limite próprio por veículo ou por área'],
  },
  {
    id: 'areas',
    answer: 'Você é avisado na entrada e na saída de cada área.',
    detail:
      'Você cadastra áreas como garagem, cliente, zona escolar, área restrita e área de operação. Cada uma pode avisar na entrada, na saída ou nas duas. O aviso diz qual é a área, de que tipo e em que ponto o caminhão cruzou.',
    facts: ['Entrar em área restrita: crítico', 'Sair da área de operação: crítico', 'Outras entradas e saídas: informativo'],
  },
  {
    id: 'stop',
    answer: 'Parada fora do normal vira aviso.',
    detail:
      'O sistema marca desde quando o caminhão está parado, há quanto tempo e em que lugar. Você só precisa agir quando a parada foge do normal, em vez de conferir veículo por veículo.',
    facts: ['Desde que horas está parado', 'Quanto tempo já dura', 'O local exato no mapa'],
  },
  {
    id: 'signal',
    answer: 'Você sabe quando e onde ele foi visto pela última vez.',
    detail:
      'Quando as leituras deixam de chegar, o sistema abre um aviso com a hora, a velocidade e o local da última leitura. Se o caminhão sumiu em alta velocidade, o caso é tratado como crítico.',
    facts: ['Hora da última leitura', 'Velocidade e local naquele momento', 'Sumiu em alta velocidade: crítico'],
  },
  {
    id: 'data',
    answer: 'A leitura errada não chega ao mapa.',
    detail:
      'Antes de valer, cada leitura é conferida. Mensagem quebrada, campo faltando, coordenada impossível e salto de GPS são recusados e vão para uma fila separada, com o motivo. Leitura repetida é ignorada, e as outras continuam passando.',
    facts: [
      'Recusadas ficam guardadas por 14 dias',
      'Repetidas são reconhecidas por 10 minutos',
      'Um erro não para o restante',
    ],
  },
  {
    id: 'lifecycle',
    answer: 'Ele é acompanhado até ser resolvido.',
    detail:
      'Todo aviso nasce aberto. Alguém confirma que viu e depois ele é resolvido. Quando a situação volta ao normal, o sistema pode resolver sozinho. Dá para saber o que ainda está pendente.',
    facts: ['Aberto, confirmado, resolvido', 'Resolução automática ou manual', 'O que está pendente fica à vista'],
  },
  {
    id: 'history',
    answer: 'O caminho fica gravado para você rever depois.',
    detail:
      'As posições são gravadas em lotes no PostGIS, um banco de dados que entende mapas. Dá para consultar o trajeto de um veículo, conferir por onde ele passou e em que horário, e refazer o percurso no mapa.',
    facts: ['Trajeto por veículo e por horário', 'Replay do percurso no mapa', 'Consultas por localização'],
  },
]
