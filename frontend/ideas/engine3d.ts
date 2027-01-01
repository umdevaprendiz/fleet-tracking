// Um desenhista 3D pequeno em WebGL2: formas arredondadas, uma luz e sombra suave.

export type Vec3 = [number, number, number]
export type Mat4 = Float32Array

export const identity = (): Mat4 => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])

export function multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16)
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
  return out
}

export const translation = (x: number, y: number, z: number): Mat4 => {
  const m = identity()
  m[12] = x
  m[13] = y
  m[14] = z
  return m
}

export const scaling = (x: number, y: number, z: number): Mat4 => {
  const m = identity()
  m[0] = x
  m[5] = y
  m[10] = z
  return m
}

export const rotationX = (a: number): Mat4 => new Float32Array([1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1])
export const rotationY = (a: number): Mat4 => new Float32Array([Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1])
export const rotationZ = (a: number): Mat4 => new Float32Array([Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])

export const perspective = (fov: number, aspect: number, near: number, far: number): Mat4 => {
  const f = 1 / Math.tan(fov / 2)
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0])
}

export const ortho = (half: number, near: number, far: number): Mat4 =>
  new Float32Array([1 / half, 0, 0, 0, 0, 1 / half, 0, 0, 0, 0, -2 / (far - near), 0, 0, 0, -(far + near) / (far - near), 1])

const unit = (v: Vec3): Vec3 => {
  const l = Math.hypot(...v) || 1
  return [v[0] / l, v[1] / l, v[2] / l]
}
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

export function lookAt(eye: Vec3, target: Vec3): Mat4 {
  const z = unit([eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]])
  const x = unit(cross([0, 1, 0], z))
  const y = cross(z, x)
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1])
}

/* ---------------------------------------------------------------- formas */

/** Triângulos soltos: x, y, z, nx, ny, nz por vértice. */
export type Shape = number[]

/** Caixa de cantos redondos, centrada na origem. */
export function roundedBox(w: number, h: number, d: number, radius: number, steps = 4): Shape {
  const half = [w / 2, h / 2, d / 2]
  const r = Math.min(radius, ...half)
  const inner = half.map((v) => v - r)
  const curve = Array.from({ length: steps + 1 }, (_, i) => Math.sin(((i / steps) * Math.PI) / 2))
  const coords = inner.map((i) => [...curve.map((s) => -i - r * s).reverse(), ...curve.map((s) => i + r * s)])
  const out: Shape = []
  for (let a = 0; a < 3; a++) {
    const u = (a + 1) % 3
    const v = (a + 2) % 3
    for (const side of [-1, 1]) {
      const vertex = (i: number, j: number) => {
        const c = [0, 0, 0]
        c[a] = side * half[a]
        c[u] = coords[u][i]
        c[v] = coords[v][j]
        const core = c.map((value, k) => Math.max(-inner[k], Math.min(inner[k], value)))
        const n = unit([c[0] - core[0], c[1] - core[1], c[2] - core[2]])
        out.push(core[0] + n[0] * r, core[1] + n[1] * r, core[2] + n[2] * r, ...n)
      }
      for (let i = 0; i < coords[u].length - 1; i++)
        for (let j = 0; j < coords[v].length - 1; j++) {
          vertex(i, j)
          vertex(i + 1, j)
          vertex(i + 1, j + 1)
          vertex(i, j)
          vertex(i + 1, j + 1)
          vertex(i, j + 1)
        }
    }
  }
  return out
}

/** Divide um contorno em triângulos, cortando uma orelha de cada vez. */
function triangulate(points: number[][]) {
  const turn = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  const left = points.map((_, i) => i)
  const out: number[][] = []
  while (left.length > 3) {
    const around = (k: number) => [left[(k + left.length - 1) % left.length], left[k], left[(k + 1) % left.length]]
    const ear = left.findIndex((_, k) => {
      const [a, b, c] = around(k).map((i) => points[i])
      return turn(a, b, c) > 0 && !left.some((i) => {
        const p = points[i]
        return p !== a && p !== b && p !== c && turn(a, b, p) >= 0 && turn(b, c, p) >= 0 && turn(c, a, p) >= 0
      })
    })
    if (ear < 0) break
    out.push(around(ear))
    left.splice(ear, 1)
  }
  out.push(left.slice(0, 3))
  return out
}

/** Dá espessura a um contorno visto de lado, com as arestas arredondadas: cabine, vidros, defletor. */
export function extrude(outline: [number, number][], depth: number, bevel = 0.08): Shape {
  const area = outline.reduce((sum, [x, y], i) => sum + x * outline[(i + 1) % outline.length][1] - outline[(i + 1) % outline.length][0] * y, 0)
  const points = area > 0 ? outline : [...outline].reverse()
  const n = points.length
  const sides = points.map(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % n]
    const l = Math.hypot(nx - x, ny - y) || 1
    return [(ny - y) / l, (x - nx) / l]
  })
  const miter = points.map((_, i) => {
    const [a, b] = [sides[(i + n - 1) % n], sides[i]]
    const k = 1 + a[0] * b[0] + a[1] * b[1]
    return [(a[0] + b[0]) / k, (a[1] + b[1]) / k]
  })
  const inset = (i: number, by: number) => [points[i][0] - miter[i][0] * by, points[i][1] - miter[i][1] * by]
  const angles = [0, 1, 2, 3].map((i) => (i * Math.PI) / 6)
  const levels = [
    ...[...angles].reverse().map((a) => ({ a, side: -1 })),
    ...angles.map((a) => ({ a, side: 1 })),
  ].map(({ a, side }) => ({ z: side * (depth / 2 - bevel + bevel * Math.sin(a)), by: bevel * (1 - Math.cos(a)), flat: Math.cos(a), nz: side * Math.sin(a) }))
  const out: Shape = []
  for (let e = 0; e < n; e++) {
    // cantos suaves compartilham a normal; quinas vivas não
    const normal = (other: number[]) => {
      if (sides[e][0] * other[0] + sides[e][1] * other[1] < 0.7) return sides[e]
      const [x, y] = [sides[e][0] + other[0], sides[e][1] + other[1]]
      const l = Math.hypot(x, y)
      return [x / l, y / l]
    }
    const ends = [
      { i: e, n: normal(sides[(e + n - 1) % n]) },
      { i: (e + 1) % n, n: normal(sides[(e + 1) % n]) },
    ]
    for (let k = 0; k < levels.length - 1; k++) {
      for (const [end, level] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        const ring = levels[k + level]
        const [x, y] = inset(ends[end].i, ring.by)
        out.push(x, y, ring.z, ends[end].n[0] * ring.flat, ends[end].n[1] * ring.flat, ring.nz)
      }
    }
  }
  const cap = points.map((_, i) => inset(i, bevel))
  for (const triangle of triangulate(cap))
    for (const side of [-1, 1]) for (const i of triangle) out.push(cap[i][0], cap[i][1], (side * depth) / 2, 0, 0, side)
  return out
}

/** Gira um perfil [altura, raio] em torno do eixo Y: cilindros, domos, pneus, esferas. */
export function lathe(profile: [number, number][], segments = 32, start = 0, sweep = Math.PI * 2): Shape {
  const edges = profile.slice(1).map(([a, r], i) => {
    const da = a - profile[i][0]
    const dr = r - profile[i][1]
    const l = Math.hypot(da, dr)
    return l < 1e-6 ? null : [-dr / l, da / l]
  })
  const smooth = (edge: number, other: number) => {
    const [a, b] = [edges[edge]!, edges[other]]
    if (!b || a[0] * b[0] + a[1] * b[1] < 0.6) return a
    const l = Math.hypot(a[0] + b[0], a[1] + b[1])
    return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]
  }
  const out: Shape = []
  edges.forEach((edge, i) => {
    if (!edge) return
    const ends = [smooth(i, i - 1), smooth(i, i + 1)]
    for (let s = 0; s < segments; s++) {
      const vertex = (end: number, step: number) => {
        const angle = start + ((s + step) / segments) * sweep
        const [a, r] = profile[i + end]
        const [na, nr] = ends[end]
        out.push(r * Math.cos(angle), a, r * Math.sin(angle), nr * Math.cos(angle), na, nr * Math.sin(angle))
      }
      vertex(0, 0)
      vertex(1, 0)
      vertex(1, 1)
      vertex(0, 0)
      vertex(1, 1)
      vertex(0, 1)
    }
  })
  return out
}

/** Um ovo/esfera: base das copas das árvores e de pontos soltos. */
export function egg(radius: number, height: number, segments = 14): Shape {
  const profile = Array.from({ length: 11 }, (_, i) => {
    const t = (i / 10) * Math.PI
    return [-Math.cos(t) * height, Math.sin(t) * radius] as [number, number]
  })
  return lathe(profile, segments)
}

/** Junta formas num desenho só, cada uma já no lugar e com a sua cor. */
export class Mesh {
  data: number[] = []

  add(shape: Shape, color: string, gloss = 0, place: Mat4 = identity()) {
    const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    const m = place
    // as normais usam os cofatores, para continuarem certas em formas achatadas
    const t = [
      m[5] * m[10] - m[6] * m[9], m[6] * m[8] - m[4] * m[10], m[4] * m[9] - m[5] * m[8],
      m[9] * m[2] - m[10] * m[1], m[10] * m[0] - m[8] * m[2], m[8] * m[1] - m[9] * m[0],
      m[1] * m[6] - m[2] * m[5], m[2] * m[4] - m[0] * m[6], m[0] * m[5] - m[1] * m[4],
    ]
    for (let i = 0; i < shape.length; i += 6) {
      const [x, y, z, nx, ny, nz] = [shape[i], shape[i + 1], shape[i + 2], shape[i + 3], shape[i + 4], shape[i + 5]]
      this.data.push(
        m[0] * x + m[4] * y + m[8] * z + m[12],
        m[1] * x + m[5] * y + m[9] * z + m[13],
        m[2] * x + m[6] * y + m[10] * z + m[14],
        t[0] * nx + t[3] * ny + t[6] * nz,
        t[1] * nx + t[4] * ny + t[7] * nz,
        t[2] * nx + t[5] * ny + t[8] * nz,
        ...rgb,
        gloss,
      )
    }
    return this
  }
}

/* ---------------------------------------------------------------- desenho */

const VERTEX = `#version 300 es
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aNormal;
layout(location=2) in vec4 aColor;
uniform mat4 uViewProj, uModel, uLight;
out vec3 vNormal, vWorld;
out vec4 vColor, vShadow;
invariant gl_Position;
void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vWorld = world.xyz;
  vNormal = mat3(uModel) * aNormal;
  vColor = aColor;
  vShadow = uLight * world;
  gl_Position = uViewProj * world;
}`

const FRAGMENT = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 vNormal, vWorld;
in vec4 vColor, vShadow;
uniform sampler2DShadow uShadow;
uniform vec3 uEye, uFog;
uniform vec2 uFogRange;
uniform float uAlpha;
out vec4 color;
void main() {
  vec3 p = vShadow.xyz / vShadow.w * 0.5 + 0.5;
  float sun = 1.0;
  if (p.x > 0.0 && p.x < 1.0 && p.y > 0.0 && p.y < 1.0) {
    float z = p.z - 0.0018;
    sun = 0.25 * (texture(uShadow, vec3(p.xy + vec2(-0.0009, -0.0004), z)) + texture(uShadow, vec3(p.xy + vec2(0.0004, -0.0009), z))
      + texture(uShadow, vec3(p.xy + vec2(0.0009, 0.0004), z)) + texture(uShadow, vec3(p.xy + vec2(-0.0004, 0.0009), z)));
  }
  vec3 n = normalize(vNormal);
  vec3 v = normalize(uEye - vWorld);
  vec3 light = normalize(vec3(0.45, 0.78, 0.32));
  vec3 fill = mix(vec3(0.72, 0.66, 0.78), vec3(0.93, 0.95, 1.0), n.y * 0.5 + 0.5);
  vec3 c = vColor.rgb * (fill * 0.86 + vec3(1.0, 0.96, 0.9) * max(dot(n, light), 0.0) * sun * 0.36);
  // uma luz fraca do lado oposto, para a sombra não ficar morta
  c += vColor.rgb * max(dot(n, vec3(-0.64, 0.28, -0.72)), 0.0) * 0.13;
  // escurece perto do chão o que não olha para cima
  c *= 1.0 - 0.3 * (1.0 - smoothstep(0.1, 1.5, vWorld.y)) * (1.0 - max(n.y, 0.0));
  if (vColor.a > 0.01) {
    // reflexo de um estúdio: chão escuro, horizonte claro, céu azulado
    vec3 r = reflect(-v, n);
    vec3 env = mix(vec3(0.24, 0.26, 0.42), vec3(0.86, 0.89, 1.0), smoothstep(-0.16, 0.1, r.y));
    env = mix(env, vec3(0.52, 0.60, 0.94), smoothstep(0.18, 0.75, r.y));
    env += 0.4 * smoothstep(0.03, 0.1, r.y) * smoothstep(0.4, 0.2, r.y) + 0.45 * smoothstep(0.8, 0.96, r.y);
    float gloss = min(vColor.a, 1.0);
    if (vColor.a > 1.5) c = mix(c, env * (vColor.rgb * 0.75 + 0.3), vColor.a - 1.4);
    else if (vColor.a > 1.15) c = mix(c, env, 0.22 + 0.7 * pow(1.0 - max(dot(n, v), 0.0), 3.0));
    else c = mix(c, env, gloss * (0.07 + 0.8 * pow(1.0 - max(dot(n, v), 0.0), 4.0)) + gloss * gloss * 0.05);
    c += gloss * pow(max(dot(n, normalize(light + v)), 0.0), 90.0) * 0.8 * sun;
  }
  c = mix(c, uFog, smoothstep(uFogRange.x, uFogRange.y, length(uEye - vWorld)));
  color = vec4(c * uAlpha, uAlpha);
}`

const DEPTH_VERTEX = `#version 300 es
layout(location=0) in vec3 aPos;
uniform mat4 uLight, uModel;
invariant gl_Position;
void main() { gl_Position = uLight * (uModel * vec4(aPos, 1.0)); }`

const DEPTH_FRAGMENT = `#version 300 es
precision highp float;
void main() {}`

export type Buffer = { vao: WebGLVertexArrayObject; count: number }
export type Item = { mesh: Buffer; model?: Mat4; alpha?: number; count?: number; shadow?: boolean }
export type Frame = { viewProj: Mat4; eye: Vec3; light: Mat4; fog: Vec3; fogRange: [number, number] }

const SHADOW_SIZE = 2048

export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true })
  if (!gl) return null

  const program = (vertex: string, fragment: string) => {
    const p = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader))
      gl.attachShader(p, shader)
    }
    gl.linkProgram(p)
    const uniform = (name: string) => gl.getUniformLocation(p, name)
    return { p, uniform }
  }
  const main = program(VERTEX, FRAGMENT)
  const depth = program(DEPTH_VERTEX, DEPTH_FRAGMENT)

  const texture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const framebuffer = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, texture, 0)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)
  const still = identity()

  return {
    upload(data: number[]): Buffer {
      const vao = gl.createVertexArray()
      gl.bindVertexArray(vao)
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
      ;[[3, 0], [3, 12], [4, 24]].forEach(([size, offset], i) => {
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, 40, offset)
      })
      gl.bindVertexArray(null)
      return { vao, count: data.length / 10 }
    },

    render(items: Item[], frame: Frame) {
      const draw = (item: Item) => {
        gl.bindVertexArray(item.mesh.vao)
        gl.drawArrays(gl.TRIANGLES, 0, Math.floor((item.count ?? item.mesh.count) / 3) * 3)
      }
      // primeiro o que o sol enxerga, para saber onde há sombra
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
      gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE)
      gl.depthMask(true)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.useProgram(depth.p)
      gl.uniformMatrix4fv(depth.uniform('uLight'), false, frame.light)
      for (const item of items) {
        if (item.shadow === false) continue
        gl.uniformMatrix4fv(depth.uniform('uModel'), false, item.model ?? still)
        draw(item)
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      // só a profundidade primeiro, para cada pixel ser colorido uma única vez
      gl.colorMask(false, false, false, false)
      gl.uniformMatrix4fv(depth.uniform('uLight'), false, frame.viewProj)
      for (const item of items) {
        if ((item.alpha ?? 1) < 1) continue
        gl.uniformMatrix4fv(depth.uniform('uModel'), false, item.model ?? still)
        draw(item)
      }
      gl.colorMask(true, true, true, true)
      gl.useProgram(main.p)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.uniform1i(main.uniform('uShadow'), 0)
      gl.uniformMatrix4fv(main.uniform('uViewProj'), false, frame.viewProj)
      gl.uniformMatrix4fv(main.uniform('uLight'), false, frame.light)
      gl.uniform3fv(main.uniform('uEye'), frame.eye)
      gl.uniform3fv(main.uniform('uFog'), frame.fog)
      gl.uniform2fv(main.uniform('uFogRange'), frame.fogRange)
      for (const solid of [true, false]) {
        if (!solid) {
          gl.enable(gl.BLEND)
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
          gl.depthMask(false)
        }
        for (const item of items) {
          const alpha = item.alpha ?? 1
          if (alpha >= 1 !== solid) continue
          gl.uniform1f(main.uniform('uAlpha'), alpha)
          gl.uniformMatrix4fv(main.uniform('uModel'), false, item.model ?? still)
          draw(item)
        }
      }
      gl.disable(gl.BLEND)
      gl.depthMask(true)
    },
  }
}
