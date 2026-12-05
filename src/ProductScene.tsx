import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { texturePath, type Flavor, type FlavorId } from "./flavors";

export type SceneStatus = "loading" | "ready" | "simple";
export type SceneCommand = { type: "in" | "out" | "reset"; index: number };

type SceneProps = {
  flavor: Flavor;
  playing: boolean;
  command: SceneCommand | null;
  onManual: () => void;
  onStatus: (status: SceneStatus) => void;
};

const start = { yaw: -0.13, pitch: 0, zoom: 1 };
const blocks = [
  { width: 2.13, height: 1.28, depth: 1.45, x: 0.33, y: 0.70, z: -0.495, tilt: 0, roll: 0 },
  { width: 1.83, height: 1.13, depth: 0.245, x: 0.015, y: 0.605, z: 0.44, tilt: -0.23, roll: 0.018 },
  { width: 1.81, height: 1.07, depth: 0.23, x: -0.17, y: 0.58, z: 0.815, tilt: -0.28, roll: 0.025 },
  { width: 1.78, height: 1.02, depth: 0.23, x: -0.34, y: 0.545, z: 1.17, tilt: -0.33, roll: 0.035 },
];

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function makePlate() {
  const shape = [
    [0, -0.12], [1.38, -0.12], [1.51, -0.095], [1.69, -0.069], [1.94, 0.012],
    [2.13, 0.10], [2.235, 0.172], [2.26, 0.204], [2.255, 0.227], [2.23, 0.239],
    [2.20, 0.224], [2.12, 0.174], [1.99, 0.114], [1.79, 0.065], [1.57, 0.033], [0, 0.031],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const geometry = new THREE.LatheGeometry(shape, 112);
  const colors = [];
  const positions = geometry.attributes.position;
  const palette = new THREE.Color();
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    const radius = Math.hypot(x, z);
    const angle = Math.atan2(x, z);
    const band = Math.sin(radius * 89 + Math.sin(angle * 9) * 1.1) * 0.013;
    const engraved = radius > 1.83 ? Math.cos(angle * 61 + radius * 22) * 0.017 : 0;
    palette.setHSL(0.064, 0.48, 0.147 + band + engraved + (radius > 2.15 ? 0.034 : 0));
    colors.push(palette.r, palette.g, palette.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const plate = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    vertexColors: true, metalness: 0.49, roughness: 0.56, side: THREE.DoubleSide,
  }));
  plate.scale.z = 0.88;
  plate.receiveShadow = true;
  return plate;
}

function makeContactShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const context = canvas.getContext("2d");
  if (context) {
    const fade = context.createRadialGradient(48, 48, 5, 48, 48, 48);
    fade.addColorStop(0, "#000000dc");
    fade.addColorStop(0.57, "#000000ab");
    fade.addColorStop(1, "#00000000");
    context.fillStyle = fade;
    context.fillRect(0, 0, 96, 96);
  }
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 5.2), new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false,
  }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0.15, -0.135, -0.06);
  return mesh;
}

function scatter(flavor: FlavorId, upper: boolean) {
  const random = seeded(upper ? 84723 : 36722);
  const count = upper ? 70 : flavor === "pistachio" ? 51 : flavor === "classic" ? 73 : 21;
  const palette = flavor === "pistachio"
    ? ["#9a8e28", "#bfb04a", "#747e29", "#c7b250", "#654a2e", "#aa763d"]
    : flavor === "classic" ? ["#dfb27a", "#d5a574", "#f5cf95", "#b98453"] : ["#4c291a", "#644029", "#795038", "#b38d60"];
  const geometry = flavor === "chocolate" ? new THREE.BoxGeometry(1, 1, 1) : new THREE.IcosahedronGeometry(1, 0);
  const pieces = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ roughness: 0.85 }), count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    if (upper) {
      const b = i < 48 ? blocks[0] : blocks[1 + (i % 3)];
      dummy.position.set(b.x + (random() - 0.5) * (b.width - 0.11), b.y + b.height * 0.5 + 0.006, b.z + (random() - 0.5) * (b.depth - 0.085) + Math.sin(b.tilt) * b.height * 0.5);
    } else {
      const angle = random() * Math.PI * 2;
      const radius = 1.35 + random() * 0.62;
      dummy.position.set(Math.cos(angle) * radius, 0.069 + Math.max(0, radius - 1.52) * 0.12, Math.sin(angle) * radius * 0.86);
    }
    const size = flavor === "classic" ? 0.020 : upper ? 0.021 + random() * 0.040 : 0.025 + random() * 0.067;
    dummy.rotation.set(random() * 1.2, random() * Math.PI * 2, random());
    dummy.scale.set(size * (1.1 + random() * 0.5), size * 0.5, size * (0.6 + random() * 0.5));
    dummy.updateMatrix();
    pieces.setMatrixAt(i, dummy.matrix);
    pieces.setColorAt(i, new THREE.Color(palette[Math.floor(random() * palette.length)]));
  }
  pieces.castShadow = true;
  pieces.receiveShadow = true;
  return pieces;
}

function cutHalva(block: (typeof blocks)[number], materials: THREE.Material[], index: number) {
  const geometry = new RoundedBoxGeometry(block.width, block.height, block.depth, 4, block.tilt ? 0.033 : 0.046);
  const { position: positions, normal: normals, uv } = geometry.attributes;
  const verticesPerSide = positions.count / 6;
  // Displace matching vertices together so the chipped edges stay closed at the face seams.
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const d = Math.sin(x * 96 + z * 57) * Math.sin(y * 101 - x * 79) * 0.009 + Math.cos(z * 37 + y * 55 + x * 24) * 0.009;
    positions.setXYZ(i, x + d * normals.getX(i), y + d * normals.getY(i), z + d * normals.getZ(i));
    const side = Math.floor(i / verticesPerSide);
    let u = uv.getX(i);
    let v = uv.getY(i);
    if ((side + index) % 2 === 1) u = 1 - u;
    if (index && side < 2) u = 0.19 + index * 0.13 + u * 0.18;
    if (index && (side === 2 || side === 3)) v = 0.13 + index * 0.17 + v * 0.20;
    uv.setXY(i, u, v);
  }
  const mesh = new THREE.Mesh(geometry, materials);
  mesh.position.set(block.x, block.y, block.z);
  mesh.rotation.set(block.tilt, 0, block.roll);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function disposeModel(object: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    if (child instanceof THREE.InstancedMesh) child.dispose();
    geometries.add(child.geometry);
    for (const material of Array.isArray(child.material) ? child.material : [child.material]) {
      materials.add(material);
      if (material instanceof THREE.MeshStandardMaterial) {
        if (material.map) textures.add(material.map);
        if (material.bumpMap) textures.add(material.bumpMap);
      }
      if (material instanceof THREE.MeshBasicMaterial && material.map) textures.add(material.map);
    }
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
}

async function makeHalva(id: FlavorId, anisotropy: number) {
  const loader = new THREE.TextureLoader();
  const textures = await Promise.allSettled([loader.loadAsync(texturePath(id, "side")), loader.loadAsync(texturePath(id, "top"))]);
  const [side, top] = textures.map((result) => result.status === "fulfilled" ? result.value : null);
  for (const texture of [side, top]) {
    if (!texture) continue;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = anisotropy;
  }
  const sideMaterial = new THREE.MeshStandardMaterial({ color: side ? 0xffffff : 0xdeb889, map: side, bumpMap: side, bumpScale: 0.044, roughness: 0.88 });
  const topMaterial = new THREE.MeshStandardMaterial({ color: top ? 0xffffff : id === "pistachio" ? 0x9a873b : 0xcaa16b, map: top, bumpMap: top, bumpScale: 0.052, roughness: 0.9 });
  const group = new THREE.Group();
  blocks.forEach((block, index) => group.add(cutHalva(block, [sideMaterial, sideMaterial, topMaterial, sideMaterial, sideMaterial, sideMaterial], index)));
  group.add(scatter(id, false));
  if (id === "pistachio") group.add(scatter(id, true));
  return group;
}

function SimpleModel({ flavor, world }: { flavor: Flavor; world: React.RefObject<HTMLDivElement | null> }) {
  const dimensions = 88;
  return (
    <div className="simple-world" ref={world} aria-hidden="true" style={{
      "--texture-side": `url(${texturePath(flavor.id, "side")})`,
      "--texture-top": `url(${texturePath(flavor.id, "top")})`,
    } as CSSProperties}>
      <div className="simple-plate" />
      {blocks.map((block, i) => (
        <div className="simple-block" key={i} style={{
          "--block-w": `${block.width * dimensions}px`, "--block-h": `${block.height * dimensions}px`, "--block-d": `${block.depth * dimensions}px`,
          transform: `translate3d(${block.x * dimensions}px, ${(0.57 - block.y) * dimensions}px, ${block.z * dimensions}px) rotateX(${-block.tilt}rad) rotateZ(${-block.roll}rad)`,
        } as CSSProperties}>
          <span className="simple-face simple-front" /><span className="simple-face simple-back" />
          <span className="simple-face simple-left" /><span className="simple-face simple-right" />
          <span className="simple-face simple-top" /><span className="simple-face simple-bottom" />
        </div>
      ))}
    </div>
  );
}

export default function ProductScene({ flavor, playing, command, onManual, onStatus }: SceneProps) {
  const stage = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const simpleWorld = useRef<HTMLDivElement>(null);
  const [simple, setSimple] = useState(false);
  const view = useRef({ ...start, playing });
  const changeFlavor = useRef<((id: FlavorId) => void) | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => { view.current.playing = playing; }, [playing]);

  function zoom(direction: number) {
    view.current.zoom = THREE.MathUtils.clamp(view.current.zoom + direction * 0.16, 0.64, 1.62);
  }

  useEffect(() => {
    if (!command) return;
    if (command.type === "reset") Object.assign(view.current, start);
    else zoom(command.type === "in" ? 1 : -1);
  }, [command]);

  useEffect(() => {
    const mount = surface.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    const turntable = new THREE.Group();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 35);
    const focus = new THREE.Vector3(0, 0.51, 0);
    let renderer: THREE.WebGLRenderer | undefined;
    let alive = true;
    let useSimple = false;
    let dirty = true;
    let ticket = 0;
    let product: THREE.Group | null = null;
    let aspect = 1;
    let width = 1;
    let height = 1;
    let lastTime = 0;
    let frame = 0;
    const current = { ...start };

    function switchToSimple() {
      useSimple = true;
      setSimple(true);
      onStatus("simple");
    }

    function onContextLost(event: Event) {
      event.preventDefault();
      switchToSimple();
    }

    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
      if (!context) throw new Error("WebGL unavailable");
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
      renderer.setClearColor(0, 0);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.domElement.addEventListener("webglcontextlost", onContextLost);
      mount.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xfff1d6, 0x73513c, 1.54));
      const key = new THREE.DirectionalLight(0xffe0b3, 2.45);
      key.position.set(-3.8, 5.7, 4);
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -4;
      key.shadow.camera.right = 4;
      key.shadow.camera.top = 4;
      key.shadow.camera.bottom = -4;
      key.shadow.camera.far = 16;
      key.shadow.camera.updateProjectionMatrix();
      key.shadow.normalBias = 0.022;
      key.shadow.bias = -0.00015;
      key.shadow.radius = 3.2;
      const rim = new THREE.DirectionalLight(0xffbd72, 1.8);
      rim.position.set(2.4, 2.8, -4.6);
      scene.add(key, rim, turntable, makeContactShadow());
      turntable.add(makePlate());
    } catch {
      switchToSimple();
    }

    changeFlavor.current = async (id) => {
      if (useSimple || !renderer) return;
      const request = ++ticket;
      if (!product) onStatus("loading");
      const next = await makeHalva(id, Math.min(6, renderer.capabilities.getMaxAnisotropy()));
      if (!alive || useSimple || request !== ticket) {
        disposeModel(next);
        return;
      }
      if (product) {
        turntable.remove(product);
        disposeModel(product);
      }
      product = next;
      turntable.add(next);
      dirty = true;
      onStatus("ready");
    };

    function resize() {
      if (!mount) return;
      width = Math.max(mount.clientWidth, 1);
      height = Math.max(mount.clientHeight, 1);
      aspect = width / height;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      if (!useSimple) renderer?.setSize(width, height, false);
      dirty = true;
    }
    const observer = new ResizeObserver(resize);
    observer.observe(mount);
    resize();

    function animate(time: number) {
      const elapsed = Math.min((time - (lastTime || time)) / 1000, 0.05);
      lastTime = time;
      if (view.current.playing && (product || useSimple) && !pointer.current) view.current.yaw += elapsed * 0.20;
      for (const axis of ["yaw", "pitch", "zoom"] as const) {
        const distance = view.current[axis] - current[axis];
        if (Math.abs(distance) < 0.0001) continue;
        current[axis] += Math.abs(distance) < 0.002 ? distance : distance * (1 - Math.exp(-elapsed * 14));
        dirty = true;
      }
      if (useSimple && (dirty || !simpleWorld.current?.style.transform)) {
        const scale = Math.min(1, width / 470, height / 300) * current.zoom;
        simpleWorld.current?.style.setProperty("transform", `perspective(820px) rotateX(${-0.43 - current.pitch}rad) rotateY(${current.yaw - 0.46}rad) scale(${scale})`);
      } else if (dirty && renderer) {
        const elevation = 0.45 + current.pitch;
        const distance = 7.60 * Math.max(1, 1.23 / aspect);
        const azimuth = 0.48;
        camera.position.set(Math.sin(azimuth) * distance * Math.cos(elevation), focus.y + distance * Math.sin(elevation), Math.cos(azimuth) * distance * Math.cos(elevation));
        camera.lookAt(focus);
        camera.zoom = current.zoom;
        camera.updateProjectionMatrix();
        turntable.rotation.y = current.yaw;
        renderer.render(scene, camera);
      }
      dirty = false;
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);

    return () => {
      alive = false;
      changeFlavor.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      disposeModel(scene);
      if (renderer) {
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
        renderer.domElement.remove();
        renderer.dispose();
        renderer.forceContextLoss();
      }
    };
  }, [onStatus]);

  useEffect(() => { changeFlavor.current?.(flavor.id); }, [flavor.id]);

  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || pointer.current) return;
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.dataset.dragging = "true";
    onManual();
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    view.current.yaw += (event.clientX - pointer.current.x) * 0.0108;
    view.current.pitch = THREE.MathUtils.clamp(view.current.pitch + (event.clientY - pointer.current.y) * 0.006, -0.41, 0.72);
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function up(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    delete event.currentTarget.dataset.dragging;
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    const state = view.current;
    if (event.key === "ArrowRight") state.yaw += 0.24;
    else if (event.key === "ArrowLeft") state.yaw -= 0.24;
    else if (event.key === "ArrowUp") state.pitch = Math.min(0.72, state.pitch + 0.12);
    else if (event.key === "ArrowDown") state.pitch = Math.max(-0.41, state.pitch - 0.12);
    else if (event.key === "+" || event.key === "=") zoom(1);
    else if (event.key === "-") zoom(-1);
    else if (event.key === "Home") Object.assign(state, start);
    else return;
    event.preventDefault();
    onManual();
  }

  return (
    <div ref={stage} className="scene-interaction" tabIndex={0} role="group" aria-label={`مجسم ${flavor.name}`}
      aria-describedby="viewer-instructions" onPointerDown={down} onPointerMove={move} onPointerUp={up}
      onPointerCancel={up} onLostPointerCapture={up} onKeyDown={keyboard}>
      <div ref={surface} className="scene-surface" aria-hidden="true" data-simple={simple} />
      {simple && <SimpleModel flavor={flavor} world={simpleWorld} />}
    </div>
  );
}
