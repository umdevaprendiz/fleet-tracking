export type MapColors = {
    land: string
    building: string
    park: string
    water: string
    street: string
    avenue: string
    highway: string

    edge: string
    route : string
    routeEdge: string
    text: string
    textEdge: String
}

// aqui partimos para a especificação de cada. Dia e Noite
// a paleta de cores será construída aqui com base nos critérios durante o dia.
export const DAY = {
    land: '#f4f3f0',
    building: '#eceae6',
    park: '#c9e9c8',
    water: '#a6d8f5',
    street: '#ffffff',
    avenue: '#ffffff',
    highway: '#fde08f',
    edge: '#d6d3ce',
    route: '#1a6fe8',
    routeEdge: '#0f4fb0',
    text: '#5b6168',
    textEdge: '#ffffff',
}

//aqui vai ser como será de noite (possivel de troca)
export const NIGHT: MapColors = {
    land: '#1f2835',
    building: '#25303f',
    park: '#21372f',
    water: '#101a28',
    street: '#354253',
    avenue: '#47566a',
    highway: '#5d6f87',
    edge: '#2a3646',
    route: '#5b9bff',
    routeEdge: '#274f8f',
    text: '#a9b6c6',
    textEdge: '#1a222e',
}