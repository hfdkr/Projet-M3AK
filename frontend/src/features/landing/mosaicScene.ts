import {
  CanvasTexture, DirectionalLight, ExtrudeGeometry, Group, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, NoToneMapping,
  PCFSoftShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Raycaster, Scene, ShadowMaterial, Shape, SRGBColorSpace, Vector2, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLAZES, TOPIC_ORDER, TOPIC_STYLES } from "@/components/shared/topicStyle";
import { PATHS } from "@/components/ui/Icon";
import { CROSS, PIECES, STAR, scatter, type Point } from "@/lib/zellige";

const DEPTH = 5;
const TILT = { x: -0.5, z: -0.16 };
const LIFT = 13;
const SETTLE = 7; // how fast values reach their target, per second
const REST = 0.0006;
const ICON_PIXELS = 160;

const toShape = (points: Point[]) => new Shape(points.map(([x, y]) => new Vector2(x, y)));
const extrude = (points: Point[]) => new ExtrudeGeometry(toShape(points), { depth: DEPTH, bevelEnabled: true, bevelThickness: 1.1, bevelSize: 0.9, bevelOffset: -1.35, bevelSegments: 3 });

function iconTexture(path: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = ICON_PIXELS;
  const context = canvas.getContext("2d")!;
  context.scale(ICON_PIXELS / 24, ICON_PIXELS / 24);
  context.strokeStyle = color;
  context.lineWidth = 1.9;
  context.stroke(new Path2D(path));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

type Piece = { group: Group; x: number; y: number; topic: string | null; lift: number; liftTo: number; seed: number };
type Options = { isDark: boolean; onHover: (topic: string | null) => void; onPick: (topic: string) => void };

/**
 * The same panel in glazed relief. It draws only while something moves, stops when it leaves the
 * screen, and gives back all its memory when the page closes.
 */
export function createMosaicScene(host: HTMLElement, { isDark, onHover, onPick }: Options) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.toneMapping = NoToneMapping; // The glazes must keep the exact colours of the flat drawing.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y";
  host.append(canvas);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.03).texture;
  scene.environment = environment;
  scene.environmentIntensity = 0.12;
  const sun = new DirectionalLight(0xfff8ea, 2.45);
  sun.position.set(-90, 130, 210);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 50, far: 500 });
  sun.shadow.radius = 5;
  scene.add(sun);

  const camera = new PerspectiveCamera(28, 1, 10, 1500);
  const panel = new Group();
  scene.add(panel);

  const starGeometry = extrude(STAR);
  const crossGeometry = extrude(CROSS);
  const iconGeometry = new PlaneGeometry(18, 18);
  const glazed = (color: string) => new MeshPhysicalMaterial({ color, roughness: 0.55, clearcoat: 0.45, clearcoatRoughness: 0.22 });
  const plaster = glazed("#ffffff");
  const materials = new Map(Object.entries(GLAZES).map(([name, { hex }]) => [name, glazed(hex)]));
  const iconMaterials: MeshBasicMaterial[] = [];

  const pieces: Piece[] = PIECES.map(({ kind, index, x, y }, order) => {
    const group = new Group();
    const topic = kind === "star" ? TOPIC_ORDER[index] : null;
    const style = topic ? TOPIC_STYLES[topic] : null;
    const glaze = style && (style.glaze === "honey" && !isDark ? "ink" : style.glaze);
    const mesh = new Mesh(topic ? starGeometry : crossGeometry, glaze ? materials.get(glaze)! : plaster);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData.order = order;
    group.add(mesh);
    if (style && glaze) {
      const material = new MeshBasicMaterial({ map: iconTexture(PATHS[style.icon], GLAZES[glaze].icon), transparent: true, toneMapped: false });
      iconMaterials.push(material);
      const icon = new Mesh(iconGeometry, material);
      icon.position.z = DEPTH + 1.3;
      group.add(icon);
    }
    group.position.set(x, -y, 0);
    panel.add(group);
    return { group, x, y: -y, topic, lift: 0, liftTo: 0, seed: order };
  });
  const groundMaterial = new ShadowMaterial({ opacity: 0.2 });
  const groundGeometry = new PlaneGeometry(700, 700);
  const ground = new Mesh(groundGeometry, groundMaterial);
  ground.position.z = -2;
  ground.receiveShadow = true;
  panel.add(ground);

  const state = { tilt: 0, tiltTo: 1, pointerX: 0, pointerXTo: 0, pointerY: 0, pointerYTo: 0, apart: 0, apartTo: 0 };
  let frame = 0, last = 0, isVisible = true, hovered: string | null = null;

  const draw = (now: number) => {
    frame = 0;
    const step = 1 - Math.exp(-SETTLE * Math.min(0.05, (now - last) / 1000));
    last = now;
    let rest = 0;
    const approach = (from: number, to: number, speed = 1) => { const next = MathUtils.lerp(from, to, step * speed); rest = Math.max(rest, Math.abs(to - next)); return next; };
    state.tilt = approach(state.tilt, state.tiltTo, 0.35);
    state.pointerX = approach(state.pointerX, state.pointerXTo, 0.5);
    state.pointerY = approach(state.pointerY, state.pointerYTo, 0.5);
    state.apart = approach(state.apart, state.apartTo);
    panel.rotation.set(TILT.x * state.tilt + state.pointerY * 0.1, state.pointerX * 0.16, TILT.z * state.tilt);
    for (const piece of pieces) {
      piece.lift = approach(piece.lift, piece.liftTo);
      const a = state.apart;
      const spin = scatter(piece.seed) - 0.5;
      const away = scatter(piece.seed + 40);
      piece.group.position.set(piece.x * (1 + a * 0.55), piece.y * (1 + a * 0.55), piece.lift * LIFT + a * away * 130);
      piece.group.rotation.set(a * spin * 1.6, a * (away - 0.5) * 1.6, a * spin * 2.4);
    }
    renderer.render(scene, camera);
    if (rest > REST && isVisible) wake();
  };
  const wake = () => {
    if (frame || !isVisible) return;
    if (performance.now() - last > 100) last = performance.now() - 16;
    frame = requestAnimationFrame(draw);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = host;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // The panel is 176 wide; leave air for the tilt and for a lifted star.
    camera.position.z = 118 / Math.tan(MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect);
    camera.updateProjectionMatrix();
    wake();
  };

  const ray = new Raycaster();
  const point = new Vector2();
  const topicAt = (event: PointerEvent | MouseEvent) => {
    const box = canvas.getBoundingClientRect();
    point.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(point, camera);
    const hit = ray.intersectObjects(pieces.map(({ group }) => group.children[0]), false)[0];
    return hit ? pieces[hit.object.userData.order].topic : null;
  };
  const hover = (topic: string | null) => {
    if (topic === hovered) return;
    hovered = topic;
    for (const piece of pieces) piece.liftTo = piece.topic !== null && piece.topic === topic ? 1 : 0;
    canvas.style.cursor = topic ? "pointer" : "";
    onHover(topic);
    wake();
  };
  const onMove = (event: PointerEvent) => {
    hover(topicAt(event));
    state.pointerXTo = point.x;
    state.pointerYTo = -point.y;
    wake();
  };
  const onLeave = () => { hover(null); state.pointerXTo = state.pointerYTo = 0; wake(); };
  const onClick = (event: MouseEvent) => { const topic = topicAt(event); if (topic) onPick(topic); };
  /** The panel comes apart as it leaves the screen, and closes again on the way back. */
  const onScroll = () => { state.apartTo = MathUtils.clamp((window.scrollY / window.innerHeight - 0.12) * 1.2, 0, 1); wake(); };

  const sizes = new ResizeObserver(resize);
  sizes.observe(host);
  const visibility = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; if (isVisible) wake(); });
  visibility.observe(host);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("click", onClick);
  window.addEventListener("scroll", onScroll, { passive: true });
  resize();
  onScroll();
  renderer.render(scene, camera);

  return () => {
    cancelAnimationFrame(frame);
    isVisible = false;
    sizes.disconnect();
    visibility.disconnect();
    window.removeEventListener("scroll", onScroll);
    canvas.remove();
    for (const geometry of [starGeometry, crossGeometry, iconGeometry, groundGeometry]) geometry.dispose();
    for (const material of [...materials.values(), plaster, groundMaterial]) material.dispose();
    for (const material of iconMaterials) { material.map?.dispose(); material.dispose(); }
    environment.dispose();
    pmrem.dispose();
    room.dispose();
    renderer.dispose();
  };
}
