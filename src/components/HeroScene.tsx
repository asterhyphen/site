import { useRef, useEffect, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

function DeveloperMonolith({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const leftBracketRef = useRef<THREE.Group>(null);
  const rightBracketRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    // Smooth subtle mouse parallax with natural inertia
    const targetRotX = mouse.current.y * 0.35 + Math.sin(state.clock.getElapsedTime() * 0.8) * 0.04;
    const targetRotY = mouse.current.x * 0.45 + Math.cos(state.clock.getElapsedTime() * 0.6) * 0.05;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.05);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.05);

    // Subtle independent breathing of satellite brackets
    if (leftBracketRef.current) {
      leftBracketRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.5) * 0.08;
      leftBracketRef.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 1.2) * 0.05;
    }
    if (rightBracketRef.current) {
      rightBracketRef.current.position.y = Math.cos(state.clock.getElapsedTime() * 1.5) * 0.08;
      rightBracketRef.current.rotation.z = -Math.sin(state.clock.getElapsedTime() * 1.2) * 0.05;
    }
    if (starRef.current) {
      starRef.current.rotation.z += delta * 0.25;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.25} floatIntensity={0.5}>
      <group ref={groupRef} scale={1.15}>
        {/* Main Monolith Body: Dark Obsidian Titanium Slab */}
        <RoundedBox args={[2.3, 3.0, 0.26]} radius={0.12} smoothness={4}>
          <meshPhysicalMaterial
            color="#131211"
            emissive="#241a13"
            emissiveIntensity={0.2}
            metalness={0.88}
            roughness={0.18}
            clearcoat={0.8}
            clearcoatRoughness={0.15}
          />
        </RoundedBox>

        {/* Outer Hairline Copper Chamfer Frame */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.32, 3.02, 0.22]} />
          <meshStandardMaterial
            color="#c8935a"
            metalness={0.95}
            roughness={0.15}
            wireframe
          />
        </mesh>

        {/* Recessed Screen / Workspace Plate */}
        <mesh position={[0, 0, 0.132]}>
          <planeGeometry args={[2.0, 2.65]} />
          <meshStandardMaterial
            color="#181614"
            roughness={0.4}
            metalness={0.5}
          />
        </mesh>

        {/* Top Terminal Status Header Bar */}
        <group position={[0, 1.12, 0.14]}>
          {/* Status Screws / Window Dots */}
          <mesh position={[-0.78, 0, 0]}>
            <circleGeometry args={[0.045, 16]} />
            <meshStandardMaterial color="#8a4b38" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[-0.64, 0, 0]}>
            <circleGeometry args={[0.045, 16]} />
            <meshStandardMaterial color="#c8935a" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[-0.5, 0, 0]}>
            <circleGeometry args={[0.045, 16]} />
            <meshStandardMaterial color="#4a443c" metalness={0.8} roughness={0.3} />
          </mesh>

          {/* Thin Header Divider */}
          <mesh position={[0, -0.09, 0]}>
            <planeGeometry args={[1.8, 0.008]} />
            <meshBasicMaterial color="#c8935a" transparent opacity={0.3} />
          </mesh>
        </group>

        {/* Central Sculpted Brandmark: * . - in Polished Brass */}
        <group position={[0, 0.15, 0.15]}>
          {/* Star (*) */}
          <group ref={starRef} position={[-0.52, 0, 0]}>
            <mesh rotation={[0, 0, 0]}>
              <boxGeometry args={[0.42, 0.08, 0.04]} />
              <meshStandardMaterial color="#dca268" metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 3]}>
              <boxGeometry args={[0.42, 0.08, 0.04]} />
              <meshStandardMaterial color="#dca268" metalness={0.95} roughness={0.15} />
            </mesh>
            <mesh rotation={[0, 0, -Math.PI / 3]}>
              <boxGeometry args={[0.42, 0.08, 0.04]} />
              <meshStandardMaterial color="#dca268" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>

          {/* Dot (.) */}
          <mesh position={[-0.08, -0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.075, 0.075, 0.04, 24]} />
            <meshStandardMaterial color="#f4efe9" metalness={0.92} roughness={0.12} />
          </mesh>

          {/* Dash (-) */}
          <mesh position={[0.38, -0.09, 0]}>
            <boxGeometry args={[0.38, 0.08, 0.04]} />
            <meshStandardMaterial color="#c8935a" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>

        {/* Embossed Code Syntax Rows (Subtle Geometric Glyphs) */}
        <group position={[0, -0.65, 0.14]}>
          {/* Line 1: Code prompt > const dev = true */}
          <mesh position={[-0.65, 0.16, 0]}>
            <planeGeometry args={[0.16, 0.024]} />
            <meshBasicMaterial color="#c8935a" transparent opacity={0.8} />
          </mesh>
          <mesh position={[-0.15, 0.16, 0]}>
            <planeGeometry args={[0.65, 0.018]} />
            <meshBasicMaterial color="#9e968d" transparent opacity={0.4} />
          </mesh>

          {/* Line 2: function build() { ... } */}
          <mesh position={[-0.35, -0.02, 0]}>
            <planeGeometry args={[0.75, 0.018]} />
            <meshBasicMaterial color="#9e968d" transparent opacity={0.3} />
          </mesh>
          <mesh position={[0.3, -0.02, 0]}>
            <planeGeometry args={[0.4, 0.018]} />
            <meshBasicMaterial color="#c8935a" transparent opacity={0.5} />
          </mesh>

          {/* Line 3: return "craft"; */}
          <mesh position={[-0.2, -0.2, 0]}>
            <planeGeometry args={[0.9, 0.018]} />
            <meshBasicMaterial color="#9e968d" transparent opacity={0.25} />
          </mesh>
        </group>

        {/* Satellite Floating Code Brackets: < and /> */}
        <group ref={leftBracketRef} position={[-1.5, 0.2, 0.2]}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.45, 0.035, 0.035]} />
            <meshStandardMaterial color="#c8935a" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.28, 0]} rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.45, 0.035, 0.035]} />
            <meshStandardMaterial color="#c8935a" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>

        <group ref={rightBracketRef} position={[1.5, -0.1, 0.2]}>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[0.45, 0.035, 0.035]} />
            <meshStandardMaterial color="#c8935a" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.28, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.45, 0.035, 0.035]} />
            <meshStandardMaterial color="#c8935a" metalness={0.95} roughness={0.15} />
          </mesh>
        </group>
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
          camera={{ position: [0, 0, 4.5], fov: 45 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        >
          <ambientLight intensity={0.7} />
          <directionalLight position={[4, 5, 5]} intensity={2.6} color="#fbf0e2" />
          <directionalLight position={[-4, -3, -2]} intensity={1.2} color="#8a5a3c" />
          <pointLight position={[0, 0, 2.5]} intensity={1.4} color="#c8935a" />
          <Suspense fallback={null}>
            <DeveloperMonolith mouse={mouse} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
