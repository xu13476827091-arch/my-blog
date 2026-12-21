(() => {
  const header = document.getElementById('page-header')
  if (!header) return

  const canvas = document.createElement('canvas')
  canvas.className = 'crystal-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  header.prepend(canvas)

  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power'
  })

  if (!gl) {
    canvas.remove()
    return
  }

  const vertexSource = `
    attribute vec2 aPosition;
    void main() {
      gl_Position = vec4(aPosition, 0.0, 1.0);
    }
  `

  const fragmentSource = `
    precision highp float;
    uniform vec2 uResolution;
    uniform float uTime;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < 5; i++) {
        value += amplitude * noise(p);
        p = p * 2.03 + vec2(1.7, 9.2);
        amplitude *= 0.5;
      }
      return value;
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uResolution;
      vec2 p = (uv - 0.5) * vec2(uResolution.x / uResolution.y, 1.0);
      float t = uTime * 0.10;

      float n1 = fbm(p * 1.4 + vec2(t, -t * 0.6));
      float n2 = fbm(p * 2.2 - vec2(t * 0.5, t * 0.4));

      vec2 q = vec2(p.x * 0.82 + p.y * 0.35, p.y * 0.8 - p.x * 0.28);
      q += vec2(sin(t * 1.7), cos(t * 1.1)) * 0.12;

      float a = abs(fract(q.x * 1.4 + q.y * 0.55 + n1 * 0.35) - 0.5);
      float b = abs(fract(q.y * 1.1 - q.x * 0.4 + n2 * 0.28) - 0.5);
      float facet = pow(1.0 - min(a, b) * 2.0, 3.0);

      float lineA = abs(fract(q.x * 0.9 + q.y * 0.7 + n1 * 0.25) - 0.5);
      float line = smoothstep(0.49, 0.5, lineA) * 0.2;

      vec3 deep = vec3(0.055, 0.105, 0.115);
      vec3 mid = vec3(0.300, 0.430, 0.440);
      vec3 ice = vec3(0.90, 0.990, 1.0);

      vec3 col = mix(deep, mid, smoothstep(0.15, 0.85, n1));
      col = mix(col, ice, facet * 0.06 + n2 * 0.04);
      col += ice * line * 0.12;

      vec2 g = vec2(p.x * 0.52 + p.y * 0.26, p.y * 0.62 - p.x * 0.18);
      float globalAngle = sin(t * 0.55) * 0.10;
      float gc = cos(globalAngle);
      float gs = sin(globalAngle);
      g = mat2(gc, -gs, gs, gc) * g;
      g += vec2(sin(t * 0.75), cos(t * 0.55)) * 0.22;

      vec2 facetCell = floor(g * 0.95);
      vec2 facetUv = fract(g * 0.95);
      vec2 local = facetUv - 0.5;
      float cellPhase = hash(facetCell);
      float cellAngle = (cellPhase - 0.5) * 0.34
        + sin(t * 0.8 + cellPhase * 6.2831) * 0.06;
      float cc = cos(cellAngle);
      float cs = sin(cellAngle);
      facetUv = mat2(cc, -cs, cs, cc) * local + 0.5;
      float triangle = step(1.0, facetUv.x + facetUv.y);
      float facetId = hash(facetCell + vec2(triangle * 9.7, triangle * 3.1));
      vec3 facetColor = mix(
        vec3(0.12, 0.22, 0.23),
        vec3(0.62, 0.78, 0.78),
        facetId
      );
      col = mix(col, facetColor, 0.18 + facetId * 0.08);

      float border = min(
        min(facetUv.x, 1.0 - facetUv.x),
        min(facetUv.y, 1.0 - facetUv.y)
      );
      float facetEdge = 1.0 - smoothstep(0.0, 0.004, border);
      float diagonal = abs(facetUv.x + facetUv.y - 1.0);
      facetEdge = max(facetEdge, 1.0 - smoothstep(0.0, 0.004, diagonal));
      facetEdge *= 0.25 + 0.75 * smoothstep(
        0.25,
        0.75,
        hash(facetCell + vec2(4.1, 1.7))
      );
      col = mix(col, ice, facetEdge * 0.18);

      float grain = (hash(gl_FragCoord.xy + vec2(uTime * 0.1, 0.0)) - 0.5) * 0.025;
      col += grain;
      col += vec3(0.16, 0.22, 0.22) * smoothstep(0.60, 0.0, uv.y) * 0.45;
      col *= 1.0 - 0.35 * smoothstep(0.2, 1.0, length(p * vec2(0.7, 0.7)));

      float alpha = clamp(0.20 + facetId * 0.12 + facetEdge * 0.22, 0.12, 0.62);
      gl_FragColor = vec4(col, alpha);
    }
  `

  function compile(type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(shader)
      gl.deleteShader(shader)
      throw new Error(message || 'shader compile failed')
    }
    return shader
  }

  let program
  try {
    const vertex = compile(gl.VERTEX_SHADER, vertexSource)
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource)
    program = gl.createProgram()
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'program link failed')
    }
  } catch (error) {
    console.warn('Crystal WebGL disabled:', error)
    canvas.remove()
    return
  }

  gl.useProgram(program)

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  )

  const position = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const resolution = gl.getUniformLocation(program, 'uResolution')
  const time = gl.getUniformLocation(program, 'uTime')

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
    const width = Math.max(1, Math.floor(header.clientWidth * ratio))
    const height = Math.max(1, Math.floor(header.clientHeight * ratio))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
      gl.uniform2f(resolution, width, height)
    }
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let animationId = 0
  let start = performance.now()
  let paused = false

  function render(now) {
    if (!paused) {
      const elapsed = (now - start) / 1000
      gl.uniform1f(time, elapsed)
      resize()
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    if (!reduceMotion.matches) {
      animationId = requestAnimationFrame(render)
    }
  }

  resize()
  render(performance.now())

  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', () => {
    paused = document.hidden
    if (paused) {
      cancelAnimationFrame(animationId)
    } else if (!reduceMotion.matches) {
      start = performance.now()
      animationId = requestAnimationFrame(render)
    }
  })

  reduceMotion.addEventListener('change', () => {
    cancelAnimationFrame(animationId)
    if (!reduceMotion.matches) {
      start = performance.now()
      animationId = requestAnimationFrame(render)
    }
  })
})()
