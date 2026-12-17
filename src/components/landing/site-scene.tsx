"use client";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { PINS, type PinStatus } from "./pins";

const AMBER = "#f59e0b";
const GREEN = "#10b981";

function Controls({ motion, touch }: { motion: boolean; touch: boolean }) {
  const { camera, gl } = useThree();
  const controls = useRef<OrbitControls | null>(null);
  useEffect(() => {
    const c = new OrbitControls(camera, gl.domElement);
    Object.assign(c, { enableZoom: false, enablePan: false, enableDamping: true, autoRotate: motion, autoRotateSpeed: 0.7, minPolarAngle: 0.7, maxPolarAngle: 1.32 });
    // On phones, dragging the page must still scroll it, so rotation is mouse-only.
    c.enableRotate = !touch;
    if (touch) gl.domElement.style.touchAction = "pan-y";
    c.target.set(0, 1.1, 0);
    controls.current = c;
    return () => c.dispose();
  }, [camera, gl, motion, touch]);
  useFrame(() => controls.current?.update());
  return null;
}

function Box({ position, size, color, ...rest }: { position: [number, number, number]; size: [number, number, number]; color: string; roughness?: number; metalness?: number; opacity?: number }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={rest.roughness ?? 0.85} metalness={rest.metalness ?? 0} transparent={rest.opacity !== undefined} opacity={rest.opacity ?? 1} />
    </mesh>
  );
}

function Building() {
  const parts = useMemo(() => {
    const items: { p: [number, number, number]; s: [number, number, number]; c: string; o?: number }[] = [];
    // floor slabs
    [0, 1, 2].forEach((y) => items.push({ p: [0, y * 1.05, 0], s: [4.4, 0.12, 3.4], c: "#e7e5e4" }));
    // columns: two full floors, the top floor is still going up
    for (const x of [-2, 0, 2]) for (const z of [-1.5, 1.5]) {
      items.push({ p: [x, 0.52, z], s: [0.18, 0.95, 0.18], c: "#a8a29e" });
      items.push({ p: [x, 1.57, z], s: [0.18, 0.95, 0.18], c: "#a8a29e" });
      if (x !== 2) items.push({ p: [x, 2.3 + (x === 0 ? 0.25 : 0), z], s: [0.18, x === 0 ? 0.95 : 0.45, 0.18], c: "#d6d3d1" });
    }
    // glazing on the ground floor
    items.push({ p: [-1, 0.52, 1.62], s: [1.8, 0.85, 0.04], c: "#7dd3fc", o: 0.45 });
    items.push({ p: [-2.12, 0.52, 0], s: [0.04, 0.85, 2.8], c: "#7dd3fc", o: 0.45 });
    // brick walls on the first floor
    items.push({ p: [-1, 1.57, -1.55], s: [3.8, 0.9, 0.12], c: "#c2410c" });
    items.push({ p: [1, 0.52, -1.55], s: [1.8, 0.85, 0.12], c: "#b45309" });
    // scaffolding on the top floor
    for (const x of [-2.35, -1.2, 0, 1.2, 2.35]) items.push({ p: [x, 2.75, 1.85], s: [0.04, 1.4, 0.04], c: "#78716c" });
    for (const y of [2.3, 2.85, 3.4]) items.push({ p: [0, y, 1.85], s: [4.7, 0.04, 0.04], c: "#78716c" });
    return items;
  }, []);
  return <group>{parts.map((b, i) => <Box key={i} position={b.p} size={b.s} color={b.c} opacity={b.o} />)}</group>;
}

function Crane({ motion }: { motion: boolean }) {
  const jib = useRef<THREE.Group>(null);
  const hook = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!motion) return;
    const t = clock.getElapsedTime();
    if (jib.current) jib.current.rotation.y = Math.sin(t * 0.25) * 0.9 + 0.6;
    if (hook.current) hook.current.position.y = -1.4 - Math.sin(t * 0.6) * 0.5;
  });
  return (
    <group position={[3.3, 0, -2.2]}>
      <Box position={[0, 2.6, 0]} size={[0.22, 5.2, 0.22]} color={AMBER} metalness={0.3} roughness={0.5} />
      <group ref={jib} position={[0, 5.25, 0]} rotation={[0, 0.6, 0]}>
        <Box position={[-1.6, 0, 0]} size={[4.2, 0.16, 0.16]} color={AMBER} metalness={0.3} roughness={0.5} />
        <Box position={[0.75, -0.05, 0]} size={[0.5, 0.35, 0.35]} color="#44403c" />
        <Box position={[0, 0.3, 0]} size={[0.26, 0.45, 0.26]} color="#fbbf24" />
        <group ref={hook} position={[-3.2, -1.4, 0]}>
          <Box position={[0, 0.7, 0]} size={[0.02, 1.4, 0.02]} color="#292524" />
          <Box position={[0, 0, 0]} size={[0.5, 0.18, 0.5]} color="#a16207" />
        </group>
      </group>
    </group>
  );
}

function ChangeBlock({ status, position, size }: { status: PinStatus; position: [number, number, number]; size: [number, number, number] }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (mat.current && status === "sent") mat.current.emissiveIntensity = 0.35 + Math.sin(clock.getElapsedTime() * 3) * 0.25;
  });
  const color = status === "approved" ? GREEN : AMBER;
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={status === "approved" ? 0.25 : 0.4} roughness={0.4} />
    </mesh>
  );
}

function Pin({ position, status, active, onSelect }: { position: [number, number, number]; status: PinStatus; active: boolean; onSelect: () => void }) {
  const group = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame(({ clock }) => {
    if (group.current) {
      group.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2 + position[0]) * 0.08;
      const s = active || hover ? 1.3 : 1;
      group.current.scale.lerp(new THREE.Vector3(s, s, s), 0.15);
    }
  });
  const color = status === "approved" ? GREEN : AMBER;
  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; };
  const out = () => { setHover(false); document.body.style.cursor = ""; };
  return (
    <group ref={group} position={position} onClick={(e) => { e.stopPropagation(); onSelect(); }} onPointerOver={over} onPointerOut={out}>
      <mesh position={[0, 0.2, 0]}>
        <sphereGeometry args={[0.17, 24, 24]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.1, 0.22, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      {/* larger invisible target so pins are easy to tap */}
      <mesh position={[0, 0.15, 0]} visible={false}><sphereGeometry args={[0.38, 8, 8]} /></mesh>
    </group>
  );
}

export default function SiteScene({ status, active, onSelect }: { status: Record<string, PinStatus>; active: string | null; onSelect: (id: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [motion, setMotion] = useState(true);
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    setMotion(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    setTouch(matchMedia("(pointer: coarse)").matches);
    // Stop rendering while the scene is scrolled out of view.
    const io = new IntersectionObserver(([e]) => setVisible(e!.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="size-full [mask-image:radial-gradient(ellipse_60%_62%_at_center,black_55%,transparent_100%)]">
      <Canvas shadows dpr={[1, 1.75]} frameloop={visible ? "always" : "never"} camera={{ position: [10, 6.8, 11.5], fov: 32 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.75} />
        <hemisphereLight args={["#fde68a", "#292524", 0.5]} />
        <directionalLight position={[6, 10, 5]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
        <Controls motion={motion} touch={touch} />
        <group position={[0, -0.1, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.07, 0]} receiveShadow>
            <circleGeometry args={[7.5, 64]} />
            <meshStandardMaterial color="#44403c" roughness={1} />
          </mesh>
          <gridHelper args={[15, 30, "#57534e", "#44403c"]} position={[0, -0.06, 0]} />
          <Building />
          <Crane motion={motion} />
          {PINS.map((p) => <ChangeBlock key={p.id} status={status[p.id]!} position={p.block} size={p.size} />)}
          {PINS.map((p) => <Pin key={p.id} position={p.pin} status={status[p.id]!} active={active === p.id} onSelect={() => onSelect(p.id)} />)}
        </group>
      </Canvas>
    </div>
  );
}
