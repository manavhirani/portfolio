import * as THREE from "three";

/** Ripple count, tower height, and ripple source. Each value is 0 to 1. */
export type Tuning = [number, number, number];

export type Scene = {
  setUser: (t: Tuning) => void;
  setTarget: (t: Tuning) => void;
  /** Sends a red ring through the city. */
  pulse: () => void;
  /** Throws the towers into the sky. */
  launch: () => void;
  dispose: () => void;
};

const RADIUS = 18.5;
const SPACING = 3;
/** Half of the tower width. */
const HALF = 0.7;

const shared = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform vec2 uPixels;
  uniform vec3 uUser;
  const vec3 INK = vec3(0.09, 0.10, 0.14);
  float rand(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rand(i), rand(i + vec2(1, 0)), f.x), mix(rand(i + vec2(0, 1)), rand(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
    return v;
  }
  // The towers and the frames use the same surface, so a correct tuning makes them touch.
  float surface(vec2 p, vec3 k) {
    float a = mix(-2.6, 2.6, k.z);
    vec2 c = vec2(cos(a), sin(a)) * 11.0;
    float wave = 0.5 + 0.5 * cos(length(p - c) * mix(0.12, 0.8, k.x) - uTime * 0.7);
    return 1.0 + mix(2.0, 13.0, k.y) * wave * smoothstep(25.0, 8.0, length(p));
  }
`;

/* Fragment shaders only. */
const lighting = /* glsl */ `
  const vec3 KEY = vec3(0.727, 0.545, 0.418);
  // 0 is realistic (left). 1 is anime (right).
  float anime() { return smoothstep(0.34, 0.66, gl_FragCoord.x / uPixels.x); }
  // Follows the ray to the key light and tests the tower in each cell on the way.
  float shadow(vec3 p) {
    float s = 1.0;
    vec2 dir = normalize(KEY.xz);
    for (int i = 0; i < 16; i++) {
      vec2 cell = floor((p.xz + dir * (float(i) * 1.5)) / ${SPACING}.0 + 0.5) * ${SPACING}.0;
      if (length(cell) > ${RADIUS}) continue;
      vec2 a = (cell - ${HALF} - p.xz) / KEY.xz;
      vec2 b = (cell + ${HALF} - p.xz) / KEY.xz;
      float near = max(max(min(a.x, b.x), min(a.y, b.y)), 0.0);
      float far = min(max(a.x, b.x), max(a.y, b.y));
      if (far > near && p.y + KEY.y * near < surface(cell, uUser)) s = min(s, 0.018 * near);
    }
    return s;
  }
`;

const towerVertex = /* glsl */ `
  ${shared}
  uniform float uLaunch;
  varying vec2 vCell;
  varying vec3 vN;
  varying vec3 vP;
  varying vec2 vFace;
  void main() {
    vCell = instanceMatrix[3].xz;
    vN = normal;
    vFace = uv;
    vP = vec3(position.x + vCell.x, (position.y + 0.5) * surface(vCell, uUser), position.z + vCell.y);
    float go = max(0.0, uLaunch * 1.7 - rand(vCell) * 0.7);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(vP + vec3(0.0, go * go * 60.0, 0.0), 1.0);
  }
`;

const towerFragment = /* glsl */ `
  ${shared}
  ${lighting}
  varying vec2 vCell;
  varying vec3 vN;
  varying vec3 vP;
  varying vec2 vFace;

  vec3 realistic(float sh) {
    float ao = 0.66 + 0.34 * smoothstep(-0.2, 5.0, vP.y);
    float sun = max(dot(vN, KEY), 0.0) * sh;
    vec3 light = vec3(0.56, 0.58, 0.68) + vec3(1.0, 0.80, 0.62) * sun;
    float grain = 0.93 + 0.14 * fbm(vec2(vP.x + vP.z, vP.y) * 6.0 + vCell);
    vec3 col = vec3(0.80, 0.78, 0.76) * grain;
    if (vN.y > 0.5) {
      vec2 e = abs(vFace - 0.5);
      col *= mix(0.86, 1.06, smoothstep(0.43, 0.45, max(e.x, e.y)));
      return col * light;
    }
    vec2 g = vec2(vFace.x * 4.0, vP.y * 1.6);
    vec2 id = floor(g) + vCell * 17.0 + vN.xz * 5.0;
    vec2 f = fract(g);
    float pane = smoothstep(0.16, 0.22, f.x) * smoothstep(0.84, 0.78, f.x) * smoothstep(0.16, 0.24, f.y) * smoothstep(0.88, 0.80, f.y);
    float mirror = fbm(vec2(vFace.x + rand(id) * 0.3 + vCell.x, vP.y * 0.35 + vCell.y - uTime * 0.02));
    vec3 glass = mix(vec3(0.26, 0.30, 0.40), vec3(0.95, 0.80, 0.72), mirror * mirror * 1.3);
    glass += vec3(1.0, 0.66, 0.34) * step(0.92, rand(id + 2.0)) * 0.8;
    return mix(col * light, glass * (0.6 + 0.5 * sun), pane) * ao;
  }

  vec3 cel(float sh, vec2 w) {
    float tone = vN.y > 0.5 ? (sh > 0.5 ? 1.0 : 0.0) : (vN.x > 0.5 && sh > 0.5 ? 0.86 : 0.0);
    vec3 col = mix(vec3(0.70, 0.73, 0.86), vec3(1.0, 0.985, 0.96), tone);
    if (vN.y < 0.5) {
      vec2 f = fract(vec2(vFace.x * 2.0, vP.y * 0.62));
      float pane = step(0.3, f.x) * step(f.x, 0.7) * step(0.3, f.y) * step(f.y, 0.72);
      col = mix(col, mix(vec3(0.50, 0.55, 0.75), vec3(0.80, 0.84, 0.95), tone), pane);
    }
    vec2 e = min(vFace, 1.0 - vFace) / max(w, vec2(1e-4));
    return mix(INK, col, smoothstep(0.7, 1.7, min(e.x, e.y)));
  }

  void main() {
    float m = anime();
    vec2 w = fwidth(vFace);
    float sh = shadow(vP + vN * 0.06);
    vec3 col = m < 1.0 ? realistic(sh) : vec3(0.0);
    if (m > 0.0) col = mix(col, cel(sh, w), m);
    float ring = exp(-pow((length(vCell) - uPulse * 34.0) * 0.32, 2.0)) * step(0.001, uPulse) * (1.0 - uPulse);
    gl_FragColor = vec4(mix(col, vec3(0.93, 0.25, 0.16), ring), 1.0);
  }
`;

const frameVertex = /* glsl */ `
  ${shared}
  uniform vec3 uTarget;
  uniform float uLaunch;
  varying vec2 vUvw;
  varying float vGap;
  void main() {
    vec2 cell = instanceMatrix[3].xz;
    vUvw = uv;
    float y = surface(cell, uTarget);
    vGap = abs(y - surface(cell, uUser));
    vec3 p = vec3(position.x + cell.x, y + 0.07 + uLaunch * uLaunch * 90.0, position.z + cell.y);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const frameFragment = /* glsl */ `
  varying vec2 vUvw;
  varying float vGap;
  void main() {
    vec2 d = abs(vUvw - 0.5);
    if (max(d.x, d.y) < 0.45) discard;
    // A frame fades when its tower touches it
    gl_FragColor = vec4(0.93, 0.25, 0.16, mix(0.15, 1.0, smoothstep(0.1, 1.0, vGap)));
  }
`;

const skyFragment = /* glsl */ `
  ${shared}
  ${lighting}
  uniform vec2 uRes;
  varying vec2 vUv;
  void main() {
    float m = anime();
    vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
    // Realistic: soft evening air
    vec3 real = mix(vec3(0.95, 0.83, 0.76), vec3(0.76, 0.79, 0.87), smoothstep(-0.45, 0.5, p.y + 0.12 * sin(p.x * 1.4 + uTime * 0.05)));
    float cl = smoothstep(0.42, 0.85, fbm(vec2(p.x * 1.6 - uTime * 0.008, p.y * 4.2) + 3.0));
    real = mix(real, vec3(1.0, 0.93, 0.88), cl * 0.7);
    // Anime: one flat color
    gl_FragColor = vec4(mix(real, vec3(0.955, 0.845, 0.795), m), 1.0);
  }
`;

const floorFragment = /* glsl */ `
  ${shared}
  ${lighting}
  varying vec2 vPos;
  void main() {
    float r = length(vPos);
    float w = fwidth(r);
    float edge = 21.5;
    if (r > edge + w) discard;
    float sh = shadow(vec3(vPos.x, 0.0, vPos.y));
    vec3 real = vec3(0.86, 0.82, 0.80) * (0.95 + 0.10 * fbm(vPos * 2.5)) * mix(vec3(0.58, 0.61, 0.74), vec3(1.0), smoothstep(0.0, 0.9, sh));
    vec3 flat_ = mix(vec3(0.80, 0.80, 0.90), vec3(1.0, 0.985, 0.96), step(0.5, sh));
    flat_ = mix(INK, flat_, smoothstep(edge - w * 1.2, edge - w * 2.4, r));
    gl_FragColor = vec4(mix(real, flat_, anime()), smoothstep(edge + w, edge, r));
  }
`;

export function createScene(canvas: HTMLCanvasElement, still: boolean): Scene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const uniforms = {
    uTime: { value: 4 },
    uPulse: { value: 0 },
    uLaunch: { value: 0 },
    uUser: { value: new THREE.Vector3() },
    uTarget: { value: new THREE.Vector3() },
    uPixels: { value: new THREE.Vector2(1, 1) },
    uRes: { value: new THREE.Vector2(1, 1) },
  };

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);

  const cells: [number, number][] = [];
  const n = Math.floor(RADIUS / SPACING);
  for (let x = -n; x <= n; x++)
    for (let z = -n; z <= n; z++) if (Math.hypot(x, z) * SPACING <= RADIUS) cells.push([x * SPACING, z * SPACING]);

  const place = (mesh: THREE.InstancedMesh) => {
    const m = new THREE.Matrix4();
    cells.forEach(([x, z], i) => mesh.setMatrixAt(i, m.makeTranslation(x, 0, z)));
    mesh.frustumCulled = false;
    scene.add(mesh);
  };

  const box = new THREE.BoxGeometry(HALF * 2, 1, HALF * 2);
  const towerMat = new THREE.ShaderMaterial({ uniforms, vertexShader: towerVertex, fragmentShader: towerFragment });
  place(new THREE.InstancedMesh(box, towerMat, cells.length));

  const tile = new THREE.PlaneGeometry(1.8, 1.8).rotateX(-Math.PI / 2);
  const frameMat = new THREE.ShaderMaterial({ uniforms, vertexShader: frameVertex, fragmentShader: frameFragment, transparent: true });
  place(new THREE.InstancedMesh(tile, frameMat, cells.length));

  const skyGeo = new THREE.PlaneGeometry(2, 2);
  const skyMat = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",
    fragmentShader: skyFragment,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  sky.renderOrder = -2;
  sky.frustumCulled = false;
  scene.add(sky);

  const floorGeo = new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2);
  const floorMat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: "varying vec2 vPos; void main() { vPos = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: floorFragment,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.renderOrder = -1;
  scene.add(floor);

  function resize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    uniforms.uRes.value.set(w, h);
    renderer.getDrawingBufferSize(uniforms.uPixels.value);
    // Fit the round city to the width on phones and to the height on wide screens.
    const half = Math.max(25, (22.5 * h) / w);
    camera.top = half;
    camera.bottom = -half;
    camera.left = (-half * w) / h;
    camera.right = (half * w) / h;
    camera.updateProjectionMatrix();
  }

  const user = new THREE.Vector3();
  const goal = new THREE.Vector3();
  let yaw = 0;
  let wantYaw = 0;
  let pulseAt = -1;
  let launchAt = -1;
  let first = true;
  let raf = 0;
  let last = performance.now();

  const onPointer = (e: PointerEvent) => {
    wantYaw = (e.clientX / window.innerWidth - 0.5) * 0.16;
  };

  function draw(now: number) {
    raf = requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (!still) uniforms.uTime.value += dt;
    const ease = still || first ? 1 : 1 - Math.exp(-dt * 11);
    first = false;
    uniforms.uUser.value.lerp(user, ease);
    uniforms.uTarget.value.lerp(goal, still ? 1 : 1 - Math.exp(-dt * 3.5));
    uniforms.uPulse.value = pulseAt < 0 || still ? 0 : Math.min((now - pulseAt) / 1100, 1);
    uniforms.uLaunch.value = launchAt < 0 || still ? 0 : (now - launchAt) / 1000;
    yaw += (wantYaw - yaw) * (1 - Math.exp(-dt * 4));
    // True isometric angle: 45 degrees around, 35.26 degrees down.
    const a = Math.PI / 4 + (still ? 0 : yaw);
    camera.position.set(Math.sin(a) * 100, 81.65 * 0.866, Math.cos(a) * 100);
    camera.lookAt(0, 0, 0);
    camera.translateY(canvas.clientHeight > canvas.clientWidth ? -9 : 1);
    renderer.render(scene, camera);
  }

  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  window.addEventListener("pointermove", onPointer, { passive: true });
  raf = requestAnimationFrame(draw);

  return {
    setUser: (t) => void user.set(...t),
    setTarget: (t) => void goal.set(...t),
    pulse: () => { pulseAt = performance.now(); },
    launch: () => { launchAt = performance.now(); },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      [box, tile, skyGeo, floorGeo, towerMat, frameMat, skyMat, floorMat].forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
}
