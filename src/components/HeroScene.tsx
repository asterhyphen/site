import { useRef, useEffect, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function KineticArtifact({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Smooth subtle mouse parallax with lerp
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      mouse.current.y * 0.4 + state.clock.getElapsedTime() * 0.04,
      0.04
    );
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      mouse.current.x * 0.45 + state.clock.getElapsedTime() * 0.06,
      0.04
    );

    if (outerRingRef.current) {
      outerRingRef.current.rotation.x += delta * 0.22;
      outerRingRef.current.rotation.y += delta * 0.14;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.y -= delta * 0.28;
      midRingRef.current.rotation.z += delta * 0.18;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.35;
      coreRef.current.rotation.x += delta * 0.15;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.6}>
      <group ref={groupRef} scale={1.2}>
        {/* Outer Milled Brass Ring */}
        <mesh ref={outerRingRef}>
          <torusGeometry args={[1.9, 0.035, 32, 100]} />
          <meshStandardMaterial
            color="#c8935a"
            metalness={0.94}
            roughness={0.18}
          />
        </mesh>

        {/* Mid Burnished Copper Ring */}
        <mesh ref={midRingRef} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[1.45, 0.028, 32, 100]} />
          <meshStandardMaterial
            color="#a77042"
            metalness={0.92}
            roughness={0.22}
          />
        </mesh>

        {/* Center Faceted Obsidian Core */}
        <mesh ref={coreRef}>
          <octahedronGeometry args={[0.7, 0]} />
          <meshPhysicalMaterial
            color="#1c1916"
            emissive="#382518"
            emissiveIntensity={0.35}
            metalness={0.88}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.15}
          />
        </mesh>

        {/* Geometric Wire Latitude Cage */}
        <mesh>
          <icosahedronGeometry args={[0.95, 1]} />
          <meshBasicMaterial color="#c8935a" wireframe transparent opacity={0.2} />
        </mesh>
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
          camera={{ position: [0, 0, 4.6], fov: 45 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        >
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 6, 5]} intensity={2.4} color="#faecd9" />
          <directionalLight position={[-4, -4, -2]} intensity={1.1} color="#8a5a3c" />
          <pointLight position={[0, 0, 2.5]} intensity={1.2} color="#c8935a" />
          <Suspense fallback={null}>
            <KineticArtifact mouse={mouse} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
