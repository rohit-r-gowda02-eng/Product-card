import { useEffect, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Html, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ArrowLeft, Move3d } from 'lucide-react';
import type { Product } from '../types/product';
import { resolveProductImage } from '../utils/productArt';
import { formatPrice } from '../utils/currency';
import { useStore } from '../store/useStore';

function useSvgTexture(svgUrl: string) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 544;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        setTexture(tex);
      }
    };
    img.src = svgUrl;
  }, [svgUrl]);

  return texture;
}

function Product3DPlane({
  product,
  position,
  scale = [1.05, 1.15, 1],
  withHanger = false,
  onSelect,
}: {
  product: Product;
  position: [number, number, number];
  scale?: [number, number, number];
  withHanger?: boolean;
  onSelect: (slug: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const currency = useStore((s) => s.currency);

  const svgUrl = useMemo(
    () =>
      resolveProductImage(
        product.slug,
        product.artType,
        product.primaryColor,
        product.accentColor,
        'front',
        withHanger
      ),
    [product, withHanger]
  );

  const texture = useSvgTexture(svgUrl);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  return (
    <group
      position={position}
      scale={hovered ? [1.08, 1.08, 1.08] : [1, 1, 1]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(product.slug);
      }}
    >
      {texture && (
        <mesh castShadow>
          <planeGeometry args={[scale[0], scale[1]]} />
          <meshStandardMaterial
            map={texture}
            transparent
            alphaTest={0.05}
            roughness={0.7}
          />
        </mesh>
      )}
      {hovered && (
        <Html position={[0, -scale[1] / 2 - 0.18, 0.1]} center distanceFactor={8}>
          <div className="px-3 py-1.5 rounded-full bg-[#1A1612] text-[#F6F1E7] text-[11px] font-semibold whitespace-nowrap shadow-lg pointer-events-none">
            {product.name} · {formatPrice(product.price, currency)}
          </div>
        </Html>
      )}
    </group>
  );
}

function BoutiqueRoom({
  products,
  onSelectProduct,
}: {
  products: Product[];
  onSelectProduct: (slug: string) => void;
}) {
  const bySlug = useMemo(() => {
    const m = new Map<string, Product>();
    products.forEach((p) => m.set(p.slug, p));
    return m;
  }, [products]);

  const getP = (slug: string) => bySlug.get(slug) || products[0];

  const railItems = [
    'tee-white',
    'hoodie-cream',
    'linen-blazer-sage',
    'trench-coat-beige',
    'puffer-black',
  ].map(getP);

  return (
    <group>
      {/* Back Wall (Cream/Beige) */}
      <mesh position={[0, 1.8, -1.8]} receiveShadow>
        <boxGeometry args={[14, 6.5, 0.2]} />
        <meshStandardMaterial color="#EFE8DA" roughness={0.9} />
      </mesh>

      {/* Left Side Wall */}
      <mesh position={[-6.9, 1.8, 1.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[7, 6.5, 0.2]} />
        <meshStandardMaterial color="#E8DFCF" roughness={0.9} />
      </mesh>

      {/* Right Side Wall */}
      <mesh position={[6.9, 1.8, 1.5]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <boxGeometry args={[7, 6.5, 0.2]} />
        <meshStandardMaterial color="#E8DFCF" roughness={0.9} />
      </mesh>

      {/* Taupe Floor */}
      <mesh position={[0, -1.45, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 7]} />
        <meshStandardMaterial color="#8C8272" roughness={0.85} />
      </mesh>

      {/* Cream Skirting Line */}
      <mesh position={[0, -1.38, -1.68]}>
        <boxGeometry args={[13.8, 0.14, 0.06]} />
        <meshStandardMaterial color="#F6F1E7" roughness={0.7} />
      </mesh>

      {/* Center Metal Clothing Rail */}
      <group position={[0, 0.95, -1.2]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 5.4, 20]} />
          <meshStandardMaterial color="#9C9284" metalness={0.85} roughness={0.25} />
        </mesh>
        {/* Rail vertical supports */}
        <mesh position={[-2.6, -1.2, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 2.4, 16]} />
          <meshStandardMaterial color="#6E6559" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[2.6, -1.2, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 2.4, 16]} />
          <meshStandardMaterial color="#6E6559" metalness={0.8} roughness={0.3} />
        </mesh>

        {railItems.map((p, idx) => (
          <Product3DPlane
            key={p.id}
            product={p}
            position={[-2.0 + idx * 1.0, -0.72, 0.08]}
            scale={[0.98, 1.25, 1]}
            withHanger
            onSelect={onSelectProduct}
          />
        ))}
      </group>

      {/* Left Wall: Two Shelves with Shoes */}
      <group position={[-4.2, 0, -1.45]}>
        <RoundedBox args={[2.2, 0.08, 0.55]} radius={0.02} position={[0, 0.55, 0]} castShadow>
          <meshStandardMaterial color="#D6C7B2" roughness={0.7} />
        </RoundedBox>
        <Product3DPlane
          product={getP('court-sneaker-green')}
          position={[-0.5, 1.05, 0.05]}
          scale={[0.9, 0.9, 1]}
          onSelect={onSelectProduct}
        />
        <Product3DPlane
          product={getP('knit-runner')}
          position={[0.5, 1.05, 0.05]}
          scale={[0.9, 0.9, 1]}
          onSelect={onSelectProduct}
        />

        <RoundedBox args={[2.2, 0.08, 0.55]} radius={0.02} position={[0, -0.55, 0]} castShadow>
          <meshStandardMaterial color="#D6C7B2" roughness={0.7} />
        </RoundedBox>
        <Product3DPlane
          product={getP('chelsea-boots-black')}
          position={[-0.5, -0.02, 0.05]}
          scale={[0.9, 0.95, 1]}
          onSelect={onSelectProduct}
        />
        <Product3DPlane
          product={getP('suede-loafer-taupe')}
          position={[0.5, -0.05, 0.05]}
          scale={[0.9, 0.9, 1]}
          onSelect={onSelectProduct}
        />
      </group>

      {/* Right Wall: Brass Pegs with Caps & Tote */}
      <group position={[4.1, 0, -1.55]}>
        {[
          { slug: 'cap-green', pos: [-0.6, 0.9, 0.12] as [number, number, number], s: 0.78 },
          { slug: 'cap-corduroy-cream', pos: [0.55, 0.9, 0.12] as [number, number, number], s: 0.78 },
          { slug: 'tote-tan', pos: [-0.6, -0.25, 0.12] as [number, number, number], s: 1.05 },
          { slug: 'bowler-burgundy', pos: [0.55, -0.25, 0.12] as [number, number, number], s: 0.95 },
        ].map((item) => (
          <group key={item.slug}>
            {/* Brass ball peg */}
            <mesh position={[item.pos[0], item.pos[1] + 0.45, -0.05]}>
              <sphereGeometry args={[0.06, 16, 16]} />
              <meshStandardMaterial color="#D4A24C" metalness={0.85} roughness={0.25} />
            </mesh>
            <Product3DPlane
              product={getP(item.slug)}
              position={item.pos}
              scale={[item.s, item.s, 1]}
              onSelect={onSelectProduct}
            />
          </group>
        ))}
      </group>
    </group>
  );
}

interface ThreeStoreViewProps {
  products: Product[];
  onBack: () => void;
  onSelectProduct: (slug: string) => void;
}

export function ThreeStoreView({
  products,
  onBack,
  onSelectProduct,
}: ThreeStoreViewProps) {
  return (
    <div className="relative flex-1 w-full h-full bg-[#E3DACB] overflow-hidden">
      {/* Top-left Back to store button */}
      <button
        type="button"
        onClick={onBack}
        className="absolute top-4 left-4 sm:left-8 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A1612] text-[#F6F1E7] text-xs font-semibold shadow-boutique hover:bg-[#2F2922] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to store
      </button>

      {/* Orbit hint */}
      <div className="absolute top-4 right-4 sm:right-8 z-20 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F6F1E7]/85 backdrop-blur-md border border-[#1A1612]/12 text-[11px] font-medium text-[#1A1612] pointer-events-none">
        <Move3d className="w-4 h-4" />
        Drag to orbit · Scroll to zoom · Click item to inspect
      </div>

      <Canvas shadows camera={{ position: [0, 0.5, 5.4], fov: 46 }}>
        <color attach="background" args={['#E3DACB']} />
        <ambientLight intensity={0.85} color="#FFF8EE" />
        <directionalLight
          position={[3, 6, 5]}
          intensity={1.15}
          castShadow
          color="#FFF3E0"
        />
        <Environment preset="apartment" />
        <BoutiqueRoom products={products} onSelectProduct={onSelectProduct} />
        <OrbitControls
          enablePan
          minDistance={2.8}
          maxDistance={8.5}
          minPolarAngle={Math.PI / 3.2}
          maxPolarAngle={Math.PI / 2.05}
          minAzimuthAngle={-Math.PI / 3}
          maxAzimuthAngle={Math.PI / 3}
        />
      </Canvas>
    </div>
  );
}
