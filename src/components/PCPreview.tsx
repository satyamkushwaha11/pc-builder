"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, RoundedBox, Float, ContactShadows, Html } from "@react-three/drei";
import { useRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";
import type { Aesthetic } from "@/lib/types";

export type PartLabels = Partial<Record<"cpu" | "motherboard" | "ram" | "gpu" | "psu" | "case" | "cooler", string>>;

interface PreviewProps {
  aesthetic: Aesthetic;
  gpuLengthMm?: number;
  coolerType?: "Air" | "AIO";
  vramGb?: number;
  labels?: PartLabels;
}

// Colours tuned to read clearly on the light studio backdrop — visible gunmetal
// greys (not flat black) with metallic finishes that catch the light.
const PALETTES: Record<Aesthetic, { chassis: string; tray: string; pcb: string; metal: string; accent: string; rgb: boolean; glass: string }> = {
  white: { chassis: "#edeff6", tray: "#f7f8fc", pcb: "#d7dae6", metal: "#c2c7d6", accent: "#7c86a6", rgb: false, glass: "#e6eaf2" },
  black: { chassis: "#2f323e", tray: "#262934", pcb: "#20232d", metal: "#8b90a4", accent: "#646980", rgb: false, glass: "#333a45" },
  rgb: { chassis: "#2b2e3b", tray: "#20232e", pcb: "#1c2130", metal: "#9298ac", accent: "#7c5cff", rgb: true, glass: "#2a2e40" },
  neutral: { chassis: "#313443", tray: "#252836", pcb: "#1e2333", metal: "#9298ac", accent: "#5b6cff", rgb: true, glass: "#2c3040" },
};

// Case dimensions (mid-tower proportions).
const W = 1.7; // width  (X)  left tray → right glass
const H = 3.5; // height (Y)
const D = 3.3; // depth  (Z)  back → front

function Fan({
  position,
  rotation = [0, 0, 0],
  size = 0.5,
  color,
  rgb,
  speed = 5,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: number;
  color: string;
  rgb: boolean;
  speed?: number;
}) {
  const blades = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z -= dt * speed;
  });
  return (
    <group position={position} rotation={rotation}>
      {/* frame */}
      <RoundedBox args={[size, size, 0.08]} radius={0.05} smoothness={3}>
        <meshStandardMaterial color="#0d0e13" metalness={0.5} roughness={0.6} />
      </RoundedBox>
      {/* rgb ring */}
      <mesh position={[0, 0, 0.05]}>
        <torusGeometry args={[size * 0.42, 0.02, 12, 32]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={rgb ? 1.6 : 0.4} />
      </mesh>
      {/* blades */}
      <group ref={blades} position={[0, 0, 0.05]}>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} rotation={[0, 0, (i * Math.PI * 2) / 7]}>
            <boxGeometry args={[size * 0.4, size * 0.14, 0.015]} />
            <meshStandardMaterial color={rgb ? "#20222c" : "#2a2d3a"} />
          </mesh>
        ))}
        <mesh>
          <cylinderGeometry args={[size * 0.12, size * 0.12, 0.06, 16]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={rgb ? 0.8 : 0.2} />
        </mesh>
      </group>
    </group>
  );
}

function RGBStrip({ rgb, accent }: { rgb: boolean; accent: string }) {
  const refs = useRef<THREE.Mesh[]>([]);
  useFrame((state) => {
    if (!rgb) return;
    const t = state.clock.elapsedTime;
    refs.current.forEach((m, i) => {
      if (!m) return;
      const c = new THREE.Color().setHSL((t * 0.12 + i / 16) % 1, 0.85, 0.6);
      const mat = m.material as THREE.MeshStandardMaterial;
      mat.color.copy(c);
      mat.emissive.copy(c);
    });
  });
  return (
    <group position={[-W / 2 + 0.06, 0, D / 2 - 0.12]}>
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh key={i} ref={(el) => { if (el) refs.current[i] = el; }} position={[0, (i - 8) * 0.19 + 0.1, 0]}>
          <boxGeometry args={[0.04, 0.13, 0.04]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={rgb ? 1.4 : 0.3} />
        </mesh>
      ))}
    </group>
  );
}

function Rig({ aesthetic, gpuLengthMm = 280, coolerType = "Air", vramGb = 8, labels = {} }: PreviewProps) {
  const pal = PALETTES[aesthetic] ?? PALETTES.neutral;
  const gpuLen = useMemo(() => Math.min(D - 0.5, Math.max(1.6, gpuLengthMm / 110)), [gpuLengthMm]);
  const gpuThick = Math.min(0.34, 0.22 + vramGb / 90);

  const [hovered, setHovered] = useState<{ label: string; pos: [number, number, number] } | null>(null);
  useEffect(() => () => void (document.body.style.cursor = "auto"), []);

  // Pointer handlers that pop a name tag for a part on hover.
  const tag = (key: keyof PartLabels, pos: [number, number, number]) => {
    const label = labels[key];
    if (!label) return {};
    return {
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered({ label, pos });
        document.body.style.cursor = "pointer";
      },
      onPointerOut: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered((h) => (h?.label === label ? null : h));
        document.body.style.cursor = "auto";
      },
    };
  };

  const chassisMat = <meshStandardMaterial color={pal.chassis} metalness={0.55} roughness={0.45} />;

  return (
    <group position={[0, 0.1, 0]}>
      {/* ---------- chassis panels ---------- */}
      {/* back */}
      <mesh position={[0, 0, -D / 2]}>
        <boxGeometry args={[W, H, 0.06]} />
        {chassisMat}
      </mesh>
      {/* left (behind tray) */}
      <mesh position={[-W / 2, 0, 0]}>
        <boxGeometry args={[0.06, H, D]} />
        {chassisMat}
      </mesh>
      {/* top */}
      <mesh position={[0, H / 2, 0]} {...tag("case", [0, H / 2 + 0.2, 0])}>
        <boxGeometry args={[W, 0.06, D]} />
        {chassisMat}
      </mesh>
      {/* bottom */}
      <mesh position={[0, -H / 2, 0]}>
        <boxGeometry args={[W, 0.06, D]} />
        {chassisMat}
      </mesh>
      {/* right glass panel */}
      <mesh position={[W / 2, 0, 0.15]}>
        <boxGeometry args={[0.04, H - 0.1, D - 0.3]} />
        <meshPhysicalMaterial color={pal.glass} transparent opacity={0.22} roughness={0.08} metalness={0.1} transmission={0.7} thickness={0.5} />
      </mesh>
      {/* feet */}
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * (W / 2 - 0.2), -H / 2 - 0.08, sz * (D / 2 - 0.3)]}>
            <cylinderGeometry args={[0.08, 0.1, 0.12, 12]} />
            <meshStandardMaterial color="#0a0b10" />
          </mesh>
        )),
      )}

      {/* ---------- motherboard tray ---------- */}
      <group position={[-W / 2 + 0.12, 0.15, -0.15]} {...tag("motherboard", [-W / 2 + 0.35, 0.7, -0.3])}>
        <mesh>
          <boxGeometry args={[0.05, H - 0.7, D - 0.9]} />
          <meshStandardMaterial color={pal.pcb} roughness={0.55} metalness={0.35} />
        </mesh>
        {/* VRM + chipset heatsinks (brushed metal) */}
        <mesh position={[0.12, 0.95, -0.6]}>
          <boxGeometry args={[0.18, 0.5, 0.35]} />
          <meshStandardMaterial color={pal.metal} metalness={0.9} roughness={0.28} />
        </mesh>
        <mesh position={[0.1, -0.4, 0.3]}>
          <boxGeometry args={[0.14, 0.4, 0.4]} />
          <meshStandardMaterial color={pal.metal} metalness={0.85} roughness={0.32} />
        </mesh>
      </group>

      {/* ---------- CPU cooler ---------- */}
      {coolerType === "AIO" ? (
        <>
          {/* pump block on CPU */}
          <mesh position={[-W / 2 + 0.42, 0.75, -0.35]} {...tag("cooler", [-W / 2 + 0.42, 1.1, -0.35])}>
            <boxGeometry args={[0.34, 0.34, 0.34]} />
            <meshStandardMaterial color={pal.accent} emissive={pal.rgb ? pal.accent : "#000"} emissiveIntensity={pal.rgb ? 0.9 : 0.15} metalness={0.6} roughness={0.3} />
          </mesh>
          {/* radiator on top */}
          <mesh position={[0, H / 2 - 0.16, 0]}>
            <boxGeometry args={[W - 0.3, 0.18, D - 1.2]} />
            <meshStandardMaterial color="#2e3242" metalness={0.65} roughness={0.42} />
          </mesh>
        </>
      ) : (
        <group position={[-W / 2 + 0.55, 0.75, -0.35]} {...tag("cooler", [-W / 2 + 0.55, 1.4, -0.35])}>
          {/* fin stack */}
          <mesh>
            <boxGeometry args={[0.62, 0.95, 0.72]} />
            <meshStandardMaterial color="#c9ccd8" metalness={0.85} roughness={0.35} />
          </mesh>
          {/* fan on front face */}
          <Fan position={[0, 0, 0.42]} size={0.6} color={pal.rgb ? "#7c5cff" : pal.accent} rgb={pal.rgb} speed={4} />
        </group>
      )}

      {/* ---------- RAM sticks ---------- */}
      <group {...tag("ram", [-W / 2 + 0.3, 1.5, 0.3])}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[-W / 2 + 0.3, 0.95, 0.15 + i * 0.12]}>
            <boxGeometry args={[0.05, 0.85, 0.09]} />
            <meshStandardMaterial
              color={pal.rgb ? "#22d3ee" : pal.accent}
              emissive={pal.rgb ? "#22d3ee" : "#000"}
              emissiveIntensity={pal.rgb ? 0.7 : 0}
            />
          </mesh>
        ))}
      </group>

      {/* ---------- GPU (in PCIe slot, fans facing down) ---------- */}
      <group position={[-W / 2 + 0.12 + 0.3, -0.45, (D - 0.9) / 2 - gpuLen / 2 - 0.1]} {...tag("gpu", [-W / 2 + 0.42, -0.05, 0])}>
        {/* backplate + shroud (gunmetal, catches light) */}
        <mesh position={[0, gpuThick / 2, 0]}>
          <boxGeometry args={[0.52, 0.06, gpuLen]} />
          <meshStandardMaterial color="#565c74" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.5, gpuThick, gpuLen]} />
          <meshStandardMaterial color="#3d4256" metalness={0.7} roughness={0.38} />
        </mesh>
        {/* down-facing fans */}
        <Fan position={[0, -gpuThick / 2 - 0.01, gpuLen / 2 - 0.32]} rotation={[Math.PI / 2, 0, 0]} size={0.42} color={pal.rgb ? "#ff5c8a" : pal.accent} rgb={pal.rgb} speed={6} />
        <Fan position={[0, -gpuThick / 2 - 0.01, -gpuLen / 2 + 0.32]} rotation={[Math.PI / 2, 0, 0]} size={0.42} color={pal.rgb ? "#ff5c8a" : pal.accent} rgb={pal.rgb} speed={6} />
        {/* accent line on shroud */}
        <mesh position={[0.26, 0, 0]}>
          <boxGeometry args={[0.02, gpuThick * 0.6, gpuLen * 0.8]} />
          <meshStandardMaterial color={pal.rgb ? "#7c5cff" : pal.accent} emissive={pal.rgb ? "#7c5cff" : pal.accent} emissiveIntensity={pal.rgb ? 1.2 : 0.3} />
        </mesh>
      </group>

      {/* ---------- PSU shroud (bottom) ---------- */}
      <mesh position={[0, -H / 2 + 0.32, -0.1]} {...tag("psu", [0, -H / 2 + 0.6, 0.3])}>
        <boxGeometry args={[W - 0.16, 0.52, D - 0.5]} />
        <meshStandardMaterial color={pal.tray} metalness={0.4} roughness={0.6} />
      </mesh>

      {/* ---------- front intake fans ---------- */}
      {[0.75, 0.05, -0.65].map((y, i) => (
        <Fan key={i} position={[0.15, y, D / 2 - 0.16]} size={0.62} color={pal.rgb ? ["#7c5cff", "#22d3ee", "#ff5c8a"][i] : pal.accent} rgb={pal.rgb} speed={3.5} />
      ))}

      <RGBStrip rgb={pal.rgb} accent={pal.accent} />

      {/* hover name tag */}
      {hovered && (
        <Html position={hovered.pos} center distanceFactor={9} zIndexRange={[50, 0]} style={{ pointerEvents: "none" }}>
          <div
            style={{
              whiteSpace: "nowrap",
              padding: "5px 11px",
              borderRadius: 9,
              background: "rgba(9,10,17,0.94)",
              color: "#fff",
              fontSize: 13,
              fontWeight: 600,
              border: "1px solid rgba(124,92,255,0.55)",
              boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
              transform: "translateY(-6px)",
            }}
          >
            {hovered.label}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function PCPreview(props: PreviewProps) {
  const pal = PALETTES[props.aesthetic] ?? PALETTES.neutral;
  // Light studio backdrop so the build is clearly visible. White builds get a
  // slightly deeper grey so a white case still pops instead of washing out.
  const bg = props.aesthetic === "white" ? "#c4c9d6" : "#e9ecf3";
  return (
    <Canvas camera={{ position: [4.8, 1.6, 5.2], fov: 40 }} dpr={[1, 2]} shadows>
      <color attach="background" args={[bg]} />
      <ambientLight intensity={0.85} />
      <directionalLight position={[6, 7, 5]} intensity={1.4} castShadow />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} />
      {/* rim light — puts a bright edge on parts so their form reads clearly */}
      <directionalLight position={[-3, 5, -5]} intensity={0.8} color="#ffffff" />
      <pointLight position={[-2, 1, 3]} intensity={pal.rgb ? 22 : 5} color={pal.rgb ? "#7c5cff" : "#ffffff"} />
      <pointLight position={[3, -1, 2]} intensity={pal.rgb ? 16 : 4} color={pal.rgb ? "#22d3ee" : "#ffffff"} />
      <Float speed={1.1} rotationIntensity={0.12} floatIntensity={0.3}>
        <Rig {...props} />
      </Float>
      <ContactShadows position={[0, -H / 2 - 0.2, 0]} opacity={0.5} scale={9} blur={2.4} far={5} />
      <OrbitControls
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.8}
        minDistance={4.5}
        maxDistance={10}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 1.8}
      />
    </Canvas>
  );
}
