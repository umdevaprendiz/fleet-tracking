export type Status = 'Planejado' | 'Em andamento'

export const EPICS: { name: string; items: { title: string; text: string; status: Status }[] }[] = [
  {
    name: 'Simulação',
    items: [
      { title: 'Rotas e movimento', text: 'Veículos simulados percorrem rotas reais.', status: 'Planejado' },
      { title: 'Telemetria no Kafka', text: 'Cada posição vira uma mensagem.', status: 'Planejado' },
      { title: 'Injeção de falhas', text: 'Força atraso, repetição e perda de sinal.', status: 'Planejado' },
    ],
  },
  {
    name: 'Processamento',
    items: [
      { title: 'Validação e DLQ', text: 'Separa as mensagens que não passam.', status: 'Planejado' },
      { title: 'Deduplicação', text: 'A mesma leitura só conta uma vez.', status: 'Em andamento' },
      { title: 'Posição atual', text: 'Último ponto de cada veículo no Redis.', status: 'Planejado' },
      { title: 'Histórico', text: 'Trajetos gravados no PostGIS.', status: 'Planejado' },
    ],
  },
  {
    name: 'Regras e alertas',
    items: [
      { title: 'Excesso de velocidade', text: 'Limite por veículo ou por cerca.', status: 'Planejado' },
      { title: 'Cercas virtuais', text: 'Avisa na entrada e na saída.', status: 'Planejado' },
      { title: 'Parada e sinal', text: 'Parada prolongada e veículo mudo.', status: 'Planejado' },
      { title: 'Ciclo do alerta', text: 'Aberto, reconhecido e resolvido.', status: 'Em andamento' },
    ],
  },
  {
    name: 'Tela',
    items: [
      { title: 'Cadastro de caminhões', text: 'Placa, modelo e limite de velocidade.', status: 'Em andamento' },
      { title: 'Mapa ao vivo', text: 'Frota inteira se movendo.', status: 'Em andamento' },
      { title: 'Detalhe e replay', text: 'Ficha do veículo e trajeto percorrido.', status: 'Planejado' },
      { title: 'Central de alertas', text: 'Filtrar, reconhecer e resolver.', status: 'Planejado' },
    ],
  },
]
