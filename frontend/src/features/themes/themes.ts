import type { Camera } from '../map-3d/TiltedMap'

export type Theme = {
  id: string
  name: string
  summary: string
  camera: Camera
  /** O mapa ocupa o fundo inteiro e os cartões flutuam por cima. */
  fullMap?: boolean
}

export const THEMES: Theme[] = [
  { id: '01', name: 'Prancheta', summary: 'Seu rascunho: objetivos de um lado, mapa deitado do outro.', camera: 'overview' },
  { id: '02', name: 'Noite operacional', summary: 'Azul escuro, mapa à esquerda, câmera seguindo.', camera: 'follow' },
  { id: '03', name: 'Vidro', summary: 'Mapa em tela cheia com cartões translúcidos.', camera: 'follow', fullMap: true },
  { id: '04', name: 'Cockpit', summary: 'Visão de quem dirige, painéis verdes em volta.', camera: 'chase', fullMap: true },
  { id: '05', name: 'Bento', summary: 'Blocos arredondados de tamanhos diferentes.', camera: 'overview' },
  { id: '06', name: 'Terminal', summary: 'Preto e verde, tudo em fonte de código.', camera: 'follow' },
  { id: '07', name: 'Editorial', summary: 'Revista: título grande, serifa e mapa sépia.', camera: 'overview' },
  { id: '08', name: 'Planta técnica', summary: 'Desenho de engenharia em azul e linhas brancas.', camera: 'overview' },
  { id: '09', name: 'Neobrutalista', summary: 'Amarelo, contorno grosso e sombra dura.', camera: 'follow' },
  { id: '10', name: 'Palco central', summary: 'Título no meio e o mapa largo embaixo.', camera: 'overview' },
  { id: '11', name: 'Fluxo primeiro', summary: 'Começa explicando o caminho do dado.', camera: 'follow' },
  { id: '12', name: 'Painel SaaS', summary: 'Menu lateral, cara de produto corporativo.', camera: 'follow' },
  { id: '13', name: 'Synthwave', summary: 'Roxo e rosa neon, câmera de jogo de corrida.', camera: 'chase' },
  { id: '14', name: 'Caderno', summary: 'Papel quadriculado e letra de mão.', camera: 'overview' },
  { id: '15', name: 'Logística', summary: 'Laranja e grafite, faixa de sinalização.', camera: 'follow' },
  { id: '16', name: 'Zen', summary: 'Uma coluna, muito espaço e quase sem cor.', camera: 'overview' },
  { id: '17', name: 'Aurora', summary: 'Degradê escuro com o mapa num círculo.', camera: 'follow' },
  { id: '18', name: 'Cinema', summary: 'Mapa panorâmico como cena de filme.', camera: 'chase' },
  { id: '19', name: 'Torre de controle', summary: 'Avisos, mapa e coordenadas em três colunas.', camera: 'overview' },
  { id: '20', name: 'Landing clara', summary: 'Página de produto com o mapa numa janela.', camera: 'follow' },
]
