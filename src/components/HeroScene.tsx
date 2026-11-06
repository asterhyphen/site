import { useRef, useEffect, useState, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

/**
 * 3D Sculpted Asterisk (*)
 * Three intersecting precision cylinders with beveled ends and central jewel
 */
function AsteriskGlyph({ timeOffset = 0 }: { timeOffset?: number }) {
  const meshGroupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (meshGroupRef.current) {
      meshGroupRef.current.rotation.z += delta * 0.35;
      meshGroupRef.current.rotation.x = Math.sin(timeOffset + performance.now() * 0.001) * 0.15;
    }
  });

  return (
    <group ref={meshGroupRef}>
      {/* Rod 1 - Vertical */}
      <mesh>
        <cylinderGeometry args={[0.042, 0.042, 0.76, 24]} />
        <meshPhysicalMaterial
          color="#dca268"
          emissive="#522b12"
          emissiveIntensity={0.25}
          metalness={0.96}
          roughness={0.14}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
        />
      </mesh>
      {/* Rod 2 - 60 deg */}
      <mesh rotation={[0, 0, Math.PI / 3]}>
        <cylinderGeometry args={[0.042, 0.042, 0.76, 24]} />
        <meshPhysicalMaterial
          color="#e0aa6a"
          emissive="#522b12"
          emissiveIntensity={0.25}
          metalness={0.96}
          roughness={0.14}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
        />
      </mesh>
      {/* Rod 3 - -60 deg */}
      <mesh rotation={[0, 0, -Math.PI / 3]}>
        <cylinderGeometry args={[0.042, 0.042, 0.76, 24]} />
        <meshPhysicalMaterial
          color="#dca268"
          emissive="#522b12"
          emissiveIntensity={0.25}
          metalness={0.96}
          roughness={0.14}
          clearcoat={0.9}
          clearcoatRoughness={0.1}
        />
      </mesh>
      {/* Center Sphere Core */}
      <mesh>
        <sphereGeometry args={[0.075, 24, 24]} />
        <meshPhysicalMaterial
          color="#fdf0dd"
          emissive="#c8935a"
          emissiveIntensity={0.4}
          metalness={0.98}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>
    </group>
  );
}

/**
 * 3D Sculpted Period (.)
 * Floating champagne sphere with orbital micro-ring
 */
function DotGlyph() {
  const dotRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (dotRef.current) {
      const t = state.clock.getElapsedTime();
      dotRef.current.position.y = Math.sin(t * 2.2) * 0.05;
    }
  });

  return (
    <group ref={dotRef}>
      <mesh>
        <sphereGeometry args={[0.13, 32, 32]} />
        <meshPhysicalMaterial
          color="#f4efe9"
          emissive="#dca268"
          emissiveIntensity={0.3}
          metalness={0.94}
          roughness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>
      {/* Micro-ring around dot */}
      <mesh rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.22, 0.012, 16, 48]} />
        <meshStandardMaterial color="#c8935a" metalness={0.95} roughness={0.15} />
      </mesh>
    </group>
  );
}

/**
 * 3D Sculpted Hyphen (-)
 * Beveled obsidian & warm brass precision pill
 */
function DashGlyph() {
  const dashRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (dashRef.current) {
      const t = state.clock.getElapsedTime();
      dashRef.current.position.y = Math.cos(t * 1.9) * 0.04;
      dashRef.current.rotation.x = Math.sin(t * 1.5) * 0.08;
    }
  });

  return (
    <mesh ref={dashRef}>
      <boxGeometry args={[0.54, 0.09, 0.09]} />
      <meshPhysicalMaterial
        color="#dca268"
        emissive="#4a2610"
        emissiveIntensity={0.25}
        metalness={0.96}
        roughness={0.14}
        clearcoat={0.9}
        clearcoatRoughness={0.1}
      />
    </mesh>
  );
}

/**
 * Astrolabe Graduation Studs
 * Precision tick marks placed radially around the outer titanium ring
 */
function AstrolabeTicks({ radius = 2.05, count = 12 }: { radius?: number; count?: number }) {
  const studs = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      items.push({ x, y, rot: angle });
    }
    return items;
  }, [radius, count]);

  return (
    <group>
      {studs.map((s, idx) => (
        <mesh key={idx} position={[s.x, s.y, 0]} rotation={[0, 0, s.rot]}>
          <boxGeometry args={[0.08, 0.018, 0.03]} />
          <meshStandardMaterial
            color={idx % 3 === 0 ? "#fdf0dd" : "#c8935a"}
            metalness={0.95}
            roughness={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Celestial Micro-Particles
 * Stardust cluster reacting to space and ambient flow
 */
function MicroNodes({ count = 36 }: { count?: number }) {
  const pointsRef = useRef<THREE.Group>(null);

  const nodes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const r = 1.3 + Math.random() * 1.1;
      const speed = 0.2 + Math.random() * 0.4;
      arr.push({
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi),
        speed,
        scale: 0.02 + Math.random() * 0.025,
      });
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.08;
      pointsRef.current.rotation.x += delta * 0.04;
    }
  });

  return (
    <group ref={pointsRef}>
      {nodes.map((node, i) => (
        <mesh key={i} position={[node.x, node.y, node.z]}>
          <octahedronGeometry args={[node.scale, 0]} />
          <meshBasicMaterial color="#dca268" transparent opacity={0.65} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Master Kinetic Sculpture: The "Astrolabe of Code & Identity"
 * A hyper-crafted, multi-axis kinetic chronometer embedding the *.- brandmark
 */
function AstrolabeSculpture({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  const masterGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Group>(null);
  const midRingRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((state, delta) => {
    if (!masterGroupRef.current) return;

    const time = state.clock.getElapsedTime();

    // Smooth physics-based mouse parallax lerp
    const targetRotX = mouse.current.y * 0.45 + Math.sin(time * 0.4) * 0.05;
    const targetRotY = mouse.current.x * 0.55 + Math.cos(time * 0.35) * 0.05;

    masterGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      masterGroupRef.current.rotation.x,
      targetRotX,
      0.04
    );
    masterGroupRef.current.rotation.y = THREE.MathUtils.lerp(
      masterGroupRef.current.rotation.y,
      targetRotY,
      0.04
    );

    // Dynamic light tracking cursor
    if (lightRef.current) {
      lightRef.current.position.x = THREE.MathUtils.lerp(
        lightRef.current.position.x,
        mouse.current.x * 3.2,
        0.08
      );
      lightRef.current.position.y = THREE.MathUtils.lerp(
        lightRef.current.position.y,
        mouse.current.y * 3.2 + 0.4,
        0.08
      );
    }

    // Outer Gyro: Slow majestic rotation on Z & X
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.12;
      outerRingRef.current.rotation.x = Math.sin(time * 0.25) * 0.15;
    }

    // Mid Gyro: Angled precession
    if (midRingRef.current) {
      midRingRef.current.rotation.y -= delta * 0.2;
      midRingRef.current.rotation.x += delta * 0.08;
    }

    // Inner Gyro: Counter-rotation
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * 0.22;
      innerRingRef.current.rotation.y += delta * 0.16;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.4}>
      <group ref={masterGroupRef} scale={1.05}>
        {/* Dynamic Key Light following cursor */}
        <pointLight ref={lightRef} position={[2, 2, 3]} intensity={2.8} color="#fef2e2" distance={8} />

        {/* ========================================================
            CENTER BRANDMARK: * . - FLOATING IN OPTICAL BALANCE
            ======================================================== */}
        <group position={[0, 0, 0]}>
          {/* Asterisk (*) */}
          <group position={[-0.56, 0.02, 0]}>
            <AsteriskGlyph timeOffset={0} />
          </group>

          {/* Dot (.) */}
          <group position={[-0.04, -0.05, 0]}>
            <DotGlyph />
          </group>

          {/* Dash (-) */}
          <group position={[0.54, -0.05, 0]}>
            <DashGlyph />
          </group>
        </group>

        {/* ========================================================
            OUTER ASTROLABE RING (Dark Gunmetal Titanium + Gold Studs)
            ======================================================== */}
        <group ref={outerRingRef}>
          <mesh>
            <torusGeometry args={[2.05, 0.022, 32, 120]} />
            <meshPhysicalMaterial
              color="#201d1b"
              emissive="#3a2315"
              emissiveIntensity={0.15}
              metalness={0.92}
              roughness={0.18}
              clearcoat={0.8}
            />
          </mesh>
          <AstrolabeTicks radius={2.05} count={16} />
        </group>

        {/* ========================================================
            MID GIMBAL RING (Champagne Gold / Brass)
            ======================================================== */}
        <group ref={midRingRef} rotation={[Math.PI / 4, 0, Math.PI / 6]}>
          <mesh>
            <torusGeometry args={[1.72, 0.02, 32, 100]} />
            <meshStandardMaterial
              color="#e0aa6a"
              metalness={0.96}
              roughness={0.12}
            />
          </mesh>
        </group>

        {/* ========================================================
            INNER GIMBAL RING (Warm Brushed Copper)
            ======================================================== */}
        <group ref={innerRingRef} rotation={[-Math.PI / 3, Math.PI / 4, 0]}>
          <mesh>
            <torusGeometry args={[1.36, 0.016, 32, 90]} />
            <meshStandardMaterial
              color="#c8935a"
              metalness={0.94}
              roughness={0.16}
            />
          </mesh>
        </group>

        {/* ========================================================
            GEODESIC QUANTUM LATTICE (Delicate Icosahedron Wireframe)
            ======================================================== */}
        <mesh scale={1.48}>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial color="#c8935a" wireframe transparent opacity={0.12} />
        </mesh>

        {/* ========================================================
            FLOATING CELESTIAL MICRO-NODES
            ======================================================== */}
        <MicroNodes count={36} />
      </group>
    </Float>
  );
}

export default function HeroScene() {
  const mouse = useRef({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(true);
  const [isReducedMotion, setIsReducedMotion] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsReducedMotion(reducedMotionQuery.matches);

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsVisible(false);
      } else if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setIsVisible(rect.bottom > 0 && rect.top < window.innerHeight);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer.disconnect();
    };
  }, []);

  if (isReducedMotion) {
    return (
      <div aria-hidden="true" className="hero-scene-fallback">
        <div className="hero-static-artifact" />
      </div>
    );
  }

  return (
    <div ref={containerRef} aria-hidden="true" className="hero-3d-canvas-wrapper">
      {isVisible && (
        <Canvas
          dpr={[1, Math.min(window.devicePixelRatio, 1.5)]}
          camera={{ position: [0, 0, 4.5], fov: 42 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        >
          <ambientLight intensity={0.75} />
          {/* Key light: warm champagne */}
          <directionalLight position={[4, 5, 4]} intensity={2.6} color="#fdf4e7" />
          {/* Rim light: rich amber */}
          <directionalLight position={[-4, -3, -3]} intensity={1.6} color="#c87a3e" />
          {/* Fill light: subtle cool bronze */}
          <directionalLight position={[-3, 4, 2]} intensity={0.9} color="#7e6552" />

          <Suspense fallback={null}>
            <AstrolabeSculpture mouse={mouse} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
