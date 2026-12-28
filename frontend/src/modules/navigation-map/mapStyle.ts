import type {ExpressionSpecification, FilterSpecification,
LayerSpecification, StyleSpecification} from "maplibre-gl";

import { ROUTE } from '../simulation/route'

import type { MapColors } from './colors'

const SMALL = ['minor', 'service'] //rua comum, acesso, viela
const MEDIUM =  ['secondary', 'tertiary'] //bairos
const LARGE = ['primary', 'trunk', 'motorway'] //rodovia e via expressa

const only = (classes: string[]): FilterSpecification =>
    ['match', ['get', 'class'], classes, true, false]

//implemento o movimento que a rua engrossa de acordo com a aproximação do mapa

const width = (size: number): ExpressionSpecification =>
    ['interpolate', ['exponential', 1.55], ['zoom'], 12, size * 0.30, 15, size * 4.7]

const area = (id: string, layer: string, color: string,
              classes?: string[]): LayerSpecification => //recebmos tudo que será passado (exibido) em uma String
    ({
        id,
        type: 'fill',
        source: 'city',
        'source-layer': layer,
        ...(classes && {filter: only(classes) }),
        paint: { 'fill-color': color}
    })