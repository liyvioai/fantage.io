/** Compiles beside the page, not in its way: that can take half a second. */
export async function compile(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string,
) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  while (
    parallel &&
    !gl.isContextLost() &&
    !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
  ) {
    await new Promise(requestAnimationFrame);
  }
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  if (!gl.isContextLost()) {
    const why = [program, ...(gl.getAttachedShaders(program) ?? [])].map(
      (part) =>
        part instanceof WebGLShader
          ? gl.getShaderInfoLog(part)
          : gl.getProgramInfoLog(part),
    );
    console.warn("A drawing did not start.", ...why);
  }
  return null;
}

/** "#0a1b2c" becomes three numbers from 0 to 1. */
export function toRgb(hex: string) {
  const value = Number.parseInt(hex.trim().slice(1), 16);
  return [
    (value >> 16) / 255,
    ((value >> 8) & 255) / 255,
    (value & 255) / 255,
  ] as const;
}
