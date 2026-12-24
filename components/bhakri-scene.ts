import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import outline from "@/lib/outline.json";

const EXTENT = 1.1; // matches tools/bake_bhakri.py
const HALF = 0.03; // half the thickness, for a radius of about 1
const FULL_TURN = Math.PI * 2;
const HOLD = 2.6; // seconds the pieces hang apart before they come back together

/** Centres of the pieces the bhakri snaps into. */
const SITES: [number, number][] = [
  [-0.12, 0.08], [0.5, 0.22], [0.2, -0.45], [-0.45, -0.42], [-0.68, 0.2],
  [-0.25, 0.68], [0.32, 0.72], [0.8, -0.3], [-0.02, -0.86],
];

// The same wobble runs on the CPU (to deal out triangles) and in the shader (to cut the exact edge).
const wobble = (x: number, z: number): [number, number] => [
  x + 0.05 * Math.sin(z * 9 + 1.3) + 0.022 * Math.sin(z * 27 + x * 11) + 0.009 * Math.sin(z * 71 - x * 53),
  z + 0.05 * Math.sin(x * 8 + 0.4) + 0.022 * Math.sin(x * 25 - z * 13) + 0.009 * Math.sin(x * 67 + z * 59),
];

function pieceAt(x: number, z: number) {
  const [wx, wz] = wobble(x, z);
  let best = 0;
  let distance = Infinity;
  SITES.forEach(([sx, sz], i) => {
    const d = (wx - sx) ** 2 + (wz - sz) ** 2;
    if (d < distance) [best, distance] = [i, d];
  });
  return best;
}

function radiusAt(theta: number) {
  const t = ((((theta / FULL_TURN) % 1) + 1) % 1) * outline.length;
  const i = Math.floor(t);
  return THREE.MathUtils.lerp(outline[i % outline.length], outline[(i + 1) % outline.length], t - i);
}

/** One closed skin: over the top, round the rim, back under. */
function buildDisc(segments: number, rings: number) {
  const profile: [number, number][] = [];
  for (let i = 0; i <= rings; i++) {
    const s = i / rings;
    profile.push([s * 0.975, HALF]);
  }
  for (let i = 1; i < 6; i++) {
    const a = Math.PI / 2 - (i / 6) * Math.PI;
    profile.push([0.975 + 0.025 * Math.cos(a), HALF * Math.sin(a)]);
  }
  for (let i = rings; i >= 0; i -= 2) profile.push([(i / rings) * 0.975, -HALF]);

  const position: number[] = [];
  const uv: number[] = [];
  for (const [s, y] of profile) {
    for (let j = 0; j < segments; j++) {
      const theta = (j / segments) * FULL_TURN;
      const r = s * radiusAt(theta);
      const x = r * Math.cos(theta);
      const z = r * Math.sin(theta);
      // A crisp bhakri dries slightly out of flat.
      const bend = 0.045 * x * x - 0.03 * z * z + 0.02 * Math.sin(3 * theta + 0.6) * s * s;
      position.push(x, y * (1 - 0.25 * s ** 6) + bend, z);
      uv.push(x / (2 * EXTENT) + 0.5, 0.5 - z / (2 * EXTENT));
    }
  }
  const index: number[] = [];
  for (let i = 0; i < profile.length - 1; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * segments + j;
      const b = i * segments + ((j + 1) % segments);
      index.push(a, b, a + segments, b, b + segments, a + segments);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Gives each piece the triangles it touches; the shader trims them to the break line. */
function splitDisc(disc: THREE.BufferGeometry) {
  const position = disc.getAttribute("position");
  const owner = new Uint8Array(position.count);
  for (let i = 0; i < position.count; i++) owner[i] = pieceAt(position.getX(i), position.getZ(i));
  const lists: number[][] = SITES.map(() => []);
  const index = disc.getIndex()!;
  for (let i = 0; i < index.count; i += 3) {
    const tri = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    for (const piece of new Set(tri.map((v) => owner[v]))) lists[piece].push(...tri);
  }
  return lists.map((list) => {
    const geometry = new THREE.BufferGeometry();
    for (const name of ["position", "uv", "normal"]) geometry.setAttribute(name, disc.getAttribute(name));
    geometry.setIndex(list);
    return geometry;
  });
}

function cutMaterial(base: THREE.MeshStandardMaterial, piece: number) {
  const material = base.clone();
  material.side = THREE.DoubleSide;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPiece = { value: piece };
    shader.uniforms.uSites = { value: SITES.map(([x, z]) => new THREE.Vector2(x, z)) };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vRest;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position.xz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec2 vRest;
        uniform int uPiece;
        uniform vec2 uSites[${SITES.length}];`,
      )
      .replace(
        "#include <map_fragment>",
        `vec2 w = vRest + vec2(
          0.05 * sin(vRest.y * 9.0 + 1.3) + 0.022 * sin(vRest.y * 27.0 + vRest.x * 11.0) + 0.009 * sin(vRest.y * 71.0 - vRest.x * 53.0),
          0.05 * sin(vRest.x * 8.0 + 0.4) + 0.022 * sin(vRest.x * 25.0 - vRest.y * 13.0) + 0.009 * sin(vRest.x * 67.0 + vRest.y * 59.0));
        int nearest = 0;
        float best = 1e9;
        for (int i = 0; i < ${SITES.length}; i++) {
          float d = dot(w - uSites[i], w - uSites[i]);
          if (d < best) { best = d; nearest = i; }
        }
        if (nearest != uPiece) discard;
        #include <map_fragment>
        // Looking into a break shows the inside of the far skin. Paint it as crumb.
        if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.62, 0.40, 0.19) * (0.75 + 0.5 * diffuseColor.r);`,
      );
  };
  return material;
}

const easeOut = (t: number) => 1 - (1 - t) ** 4;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export type BhakriScene = {
  snap: () => void;
  /** How many places the bhakri has rolled away from centre. Negative is to the left. */
  travel: (distance: number) => void;
  dispose: () => void;
};

/**
 * Draws the bhakri on `canvas`, sized and placed to fill `slot`, a plain element that the page's CSS positions.
 */
export async function createBhakri(
  canvas: HTMLCanvasElement,
  slot: HTMLElement,
  options: { reducedMotion: boolean; onReady: () => void; onBroken: (broken: boolean) => void },
): Promise<BhakriScene> {
  const small = window.innerWidth < 800;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const loader = new THREE.TextureLoader();
  const tag = small ? "-sm" : "";
  let textures: THREE.Texture[];
  try {
    textures = await Promise.all(
      [`color${tag}`, `normal${tag}`, "height"].map((name) => loader.loadAsync(`bhakri/${name}.webp`)),
    );
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  const [map, normalMap, displacementMap] = textures;
  map.colorSpace = THREE.SRGBColorSpace;
  for (const texture of [map, normalMap]) texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.26;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.z = 10;

  // Low afternoon sun from the upper left, so every blister throws a small shadow.
  const sun = new THREE.DirectionalLight(0xffdcae, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  const wallBounce = new THREE.DirectionalLight(0xff9a5c, 0.7);
  wallBounce.position.set(5, -3, 2);
  scene.add(wallBounce);

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.ShadowMaterial({ color: 0x4a1218, opacity: 0.3 }),
  );
  wall.receiveShadow = true;
  scene.add(wall);

  const disc = buildDisc(small ? 256 : 384, small ? 64 : 100);
  const material = new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(1.15, 1.15),
    displacementMap,
    displacementScale: 0.05,
    displacementBias: -0.03,
    roughness: 0.92,
  });
  const placed = new THREE.Group(); // position and size, from the slot
  const tilted = new THREE.Group(); // leans with the pointer, the scroll and dragging
  const spun = new THREE.Group(); // turns about the bhakri's own axis
  scene.add(placed);
  placed.add(tilted);
  tilted.add(spun);

  const whole = new THREE.Mesh(disc, material);
  whole.castShadow = whole.receiveShadow = true;
  spun.add(whole);

  const pieces = splitDisc(disc).map((geometry, i) => {
    const pivot = new THREE.Vector3(SITES[i][0], 0, SITES[i][1]);
    const mesh = new THREE.Mesh(geometry, cutMaterial(material, i));
    mesh.material.customProgramCacheKey = () => "bhakri-piece";
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.position.copy(pivot).negate();
    const holder = new THREE.Group();
    holder.position.copy(pivot);
    holder.visible = false;
    holder.add(mesh);
    spun.add(holder);
    return { holder, pivot, mesh, drift: new THREE.Vector3(), turn: new THREE.Vector3() };
  });

  const CRUMBS = 90;
  const crumbs = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: 0xc08a4c, roughness: 1, flatShading: true }),
    CRUMBS,
  );
  crumbs.visible = false;
  crumbs.frustumCulled = false;
  placed.add(crumbs);
  const crumbData = Array.from({ length: CRUMBS }, () => ({
    from: new THREE.Vector3(),
    velocity: new THREE.Vector3(),
    size: 0,
  }));

  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  const drag = { active: false, moved: 0, x: 0, y: 0, yaw: 0, pitch: 0, spin: 0 };
  let brokenAt = -1;
  let now = 0;
  let travel = 0;
  let intro = options.reducedMotion ? 1 : 0;

  function layout() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    renderer.setSize(box.width, box.height, false);
    camera.aspect = box.width / box.height;
    camera.updateProjectionMatrix();
    place(box);
    const reach = placed.scale.x * 2.2;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 24 });
    sun.shadow.camera.updateProjectionMatrix();
  }

  /** Follows the slot, which slides along with the other products. */
  function place(box: DOMRect) {
    const perPixel = (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / box.height;
    const s = slot.getBoundingClientRect();
    placed.position.set(
      (s.left + s.width / 2 - box.left - box.width / 2) * perPixel,
      -(s.top + s.height / 2 - box.top - box.height / 2) * perPixel,
      0,
    );
    const scale = (Math.min(s.width, s.height) / 2) * perPixel;
    placed.scale.setScalar(scale);
    wall.position.z = -0.4 * scale;
    sun.target.position.copy(placed.position);
    sun.position.copy(placed.position).add(new THREE.Vector3(-6, 6, 4.4));
  }

  const scratch = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const axis = new THREE.Vector3(0.6, 0.5, 0.62).normalize();

  function snap(at?: THREE.Vector3) {
    if (brokenAt >= 0) return;
    const origin = at ?? new THREE.Vector3(0.1, 0, -0.05);
    pieces.forEach((piece, i) => {
      const away = scratch.copy(piece.pivot).sub(origin).setY(0);
      const near = 1 / (0.6 + away.length());
      if (away.length() < 0.05) away.set(0.3, 0, 0.2);
      piece.drift.copy(away.normalize()).multiplyScalar(0.14 + 0.1 * near);
      piece.drift.y = 0.12 + 0.3 * near * (0.6 + 0.4 * Math.sin(i * 5.1));
      piece.turn.set(piece.drift.z * 1.9, Math.sin(i * 3.7) * 0.28, -piece.drift.x * 1.9);
    });
    spun.updateWorldMatrix(true, false);
    crumbData.forEach((crumb) => {
      const angle = Math.random() * FULL_TURN;
      const r = Math.sqrt(Math.random()) * 0.75;
      crumb.from.set(origin.x * 0.5 + r * Math.cos(angle), 0.05, origin.z * 0.5 + r * Math.sin(angle));
      placed.worldToLocal(spun.localToWorld(crumb.from));
      crumb.velocity.set(Math.cos(angle) * (0.3 + r), 0.5 + Math.random() * 1.1, 0.3 + Math.random() * 1.2);
      crumb.size = 0.004 + Math.random() ** 3 * 0.022;
    });
    brokenAt = now;
    options.onBroken(true);
  }

  function poseBreak() {
    const age = brokenAt < 0 ? -1 : now - brokenAt;
    const back = THREE.MathUtils.clamp((age - HOLD) / 0.9, 0, 1);
    if (brokenAt >= 0 && back >= 1) {
      brokenAt = -1;
      options.onBroken(false);
    }
    const broken = brokenAt >= 0;
    const amount = broken ? easeOut(Math.min(age / 0.8, 1)) * (1 - easeInOut(back)) : 0;
    whole.visible = !broken;
    pieces.forEach(({ holder, pivot, drift, turn: t }) => {
      holder.visible = broken;
      holder.position.copy(pivot).addScaledVector(drift, amount * (1 + 0.05 * Math.max(age, 0) * (1 - back)));
      holder.rotation.set(t.x * amount, t.y * amount, t.z * amount);
    });
    crumbs.visible = broken && age < 1.8;
    if (crumbs.visible) {
      crumbData.forEach(({ from, velocity, size }, i) => {
        scratch.copy(from).addScaledVector(velocity, age);
        scratch.y -= 1.9 * age * age;
        turn.setFromAxisAngle(axis, age * (4 + (i % 7)));
        matrix.compose(scratch, turn, new THREE.Vector3(size, size * 0.7, size));
        crumbs.setMatrixAt(i, matrix);
      });
      crumbs.instanceMatrix.needsUpdate = true;
    }
  }

  function draw(delta: number) {
    now += delta;
    placed.visible = Math.abs(travel) < 1.6;
    if (placed.visible) place(canvas.getBoundingClientRect());
    if (!options.reducedMotion) {
      intro = Math.min(1, intro + delta / 1.5);
      if (!drag.active) drag.spin += delta * 0.07;
    }
    if (!drag.active) {
      const settle = Math.exp(-delta * 2.2);
      drag.yaw *= settle;
      drag.pitch *= settle;
    }
    const follow = 1 - Math.exp(-delta * 5);
    lean.x += (pointer.x - lean.x) * follow;
    lean.y += (pointer.y - lean.y) * follow;
    // Arrives with a flip, the way it leaves the tawa.
    const flip = (1 - easeOut(intro)) * -Math.PI * 0.95;
    tilted.rotation.set(
      1.02 + flip + lean.y * 0.14 + drag.pitch,
      0,
      0.16 - lean.x * 0.2 - drag.yaw - travel * 0.35,
      "XZY",
    );
    tilted.position.y = options.reducedMotion ? 0 : Math.sin(now * 0.9) * 0.018 + (1 - easeOut(intro)) * 0.5;
    spun.rotation.y = 0.5 + drag.spin - travel * 2.4;
    poseBreak();
    renderer.render(scene, camera);
  }

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane();
  const normal = new THREE.Vector3();
  /** Where the pointer meets the bhakri, in its own space, or null if it misses. */
  function hit(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    ndc.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    raycaster.setFromCamera(ndc, camera);
    normal.set(0, 1, 0).transformDirection(spun.matrixWorld);
    plane.setFromNormalAndCoplanarPoint(normal, spun.getWorldPosition(new THREE.Vector3()));
    const point = raycaster.ray.intersectPlane(plane, new THREE.Vector3());
    if (!point || !placed.visible) return null;
    spun.worldToLocal(point);
    return Math.hypot(point.x, point.z) < 1 ? point : null;
  }

  const down = (event: PointerEvent) => {
    if (!hit(event)) return;
    Object.assign(drag, { active: true, moved: 0, x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    if (drag.active) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      Object.assign(drag, { x: event.clientX, y: event.clientY, moved: drag.moved + Math.hypot(dx, dy) });
      drag.yaw = THREE.MathUtils.clamp(drag.yaw + dx * 0.004, -1.1, 1.1);
      drag.pitch = THREE.MathUtils.clamp(drag.pitch + dy * 0.004, -0.9, 0.9);
      drag.spin += dx * 0.003;
    } else if (event.target === canvas) {
      canvas.style.cursor = hit(event) ? "grab" : "";
    }
    if (options.reducedMotion) draw(1 / 60);
  };
  const up = (event: PointerEvent) => {
    if (!drag.active) return;
    drag.active = false;
    if (drag.moved < 6) snap(hit(event) ?? undefined);
  };
  const cancel = () => (drag.active = false);
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", cancel);

  let last = 0;
  const frame = (time: number) => {
    const delta = Math.min((time - last) / 1000, 0.05);
    last = time;
    draw(delta);
  };
  const resize = new ResizeObserver(layout);
  resize.observe(canvas);
  resize.observe(slot);
  const visible = new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? frame : null));
  visible.observe(canvas);

  layout();
  draw(0);
  options.onReady();

  return {
    snap: () => snap(),
    travel(distance) {
      travel = distance;
      if (options.reducedMotion) draw(1 / 60);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      resize.disconnect();
      visible.disconnect();
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", cancel);
      disc.dispose();
      pieces.forEach(({ mesh }) => {
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
      crumbs.geometry.dispose();
      crumbs.material.dispose();
      crumbs.dispose();
      wall.geometry.dispose();
      wall.material.dispose();
      material.dispose();
      textures.forEach((texture) => texture.dispose());
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
