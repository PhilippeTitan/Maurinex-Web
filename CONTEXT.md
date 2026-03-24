› Ok so i found and made a SICK background. lets use it. import React, { useEffect, useRef } from 'react';

  // Stripe-inspired constants - Shifted to Gold/Black/Navy Palette
  const COLORS = {
    navy: '#01050a', // Deeper black-navy
    gold: [0.85, 0.65, 0.15], // Refined Metallic Gold (RGB normalized 0-1)
    mutedGold: [0.4, 0.3, 0.1], // Deeper, shadowed gold
    bgGradient: 'radial-gradient(circle at 50% 50%, #0c121a 0%, #01050a 100%)'
  };

  const App = () => {
    const mountRef = useRef(null);

    useEffect(() => {
      // 1. Scene setup
      const container = mountRef.current;
      if (!container) return;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
      camera.position.set(0, 40, 120);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      // 2. Point Cloud Geometry
      const geometry = new THREE.BufferGeometry();
      const count = 18000; // Slightly higher density for the gold leaf effect
      const positions = new Float32Array(count * 3);

      for (let i = 0; i < count; i++) {
        let ix = (i % 150) - 75;
        let iy = Math.floor(i / 150) - 60;
        positions[i * 3] = ix * 1.8;
        positions[i * 3 + 1] = iy * 1.8;
        positions[i * 3 + 2] = 0;
      }
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      // 3. Shaders
      const vertexShader = `
        uniform float uTime;
        varying float vOpacity;
        varying vec3 vColor;

        void main() {
            vec3 pos = position;
            float d = distance(pos.xy, vec2(0.0));

            // Wave dynamics
            float wave = sin(pos.x * 0.1 - uTime * 1.8) * 4.0;
            wave += cos(pos.y * 0.12 + uTime * 1.2) * 3.0;
            wave += sin(d * 0.04 - uTime * 2.5) * 2.0;

            pos.z += wave;

            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);

            // Point size based on distance - Gold "dust" feel
            gl_PointSize = (900.0 / length(mvPosition.xyz)) * (0.8 + wave * 0.12);

            // Color mix between pure gold and deep muted gold based on wave height (elevation)
            vColor = mix(vec3(${COLORS.mutedGold.join(',')}), vec3(${COLORS.gold.join(',')}), clamp(wave / 5.0 + 0.5, 0.0, 1.0));

            // Add extra shimmer based on X position
            float shimmer = sin(pos.x * 0.5 + uTime * 4.0) * 0.15;
            vColor += shimmer;

            vOpacity = smoothstep(-10.0, 10.0, wave) * 0.7 + 0.3;

            gl_Position = projectionMatrix * mvPosition;
        }
      `;

      const fragmentShader = `
        varying vec3 vColor;
        varying float vOpacity;

        void main() {
            float r = distance(gl_PointCoord, vec2(0.5));
            if (r > 0.5) discard;

            // Sharper point for "sparkle" effect
            float strength = pow(1.0 - (r * 2.0), 1.5);
            gl_FragColor = vec4(vColor, vOpacity * strength);
        }
      `;

      const material = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader,
        fragmentShader,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      const points = new THREE.Points(geometry, material);
      points.rotation.x = -Math.PI / 3;
      scene.add(points);

      // 4. Animation Loop
      let animationFrameId;
      const animate = () => {
        const time = performance.now() * 0.0005;
        points.material.uniforms.uTime.value = time;
        points.rotation.z = time * 0.03;
        renderer.render(scene, camera);
        animationFrameId = requestAnimationFrame(animate);
      };
      animate();

      // 5. Resize handler
      const handleResize = () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      };
      window.addEventListener('resize', handleResize);

      // 6. Cleanup
      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationFrameId);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        if (container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    return (
      <div className="min-h-screen bg-[#01050a] text-white overflow-hidden font-sans">
        <section className="relative w-full h-screen flex flex-col">
          {/* Content Overlay */}
          <div className="absolute top-20 left-10 z-10 pointer-events-none max-w-xl">
            <h1 className="text-6xl font-extrabold tracking-tight mb-6 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37]
  to-[#f9e29b]">
              Premier Infrastructure
            </h1>
            <p className="text-xl text-slate-400 leading-relaxed">
              The standard for global financial exchange. Built with the permanence of gold
              and the precision of shadow, processing the world's wealth in real-time.
            </p>
            <div className="mt-8 flex gap-4 pointer-events-auto">
              <button className="bg-[#d4af37] hover:bg-[#b8962e] text-black transition-colors px-6 py-2 rounded-full font-bold">
                Secure access
              </button>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round"
  strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
              </button>
            </div>
          </div>

          {/* Canvas Container */}
          <div
            ref={mountRef}
            className="flex-grow w-full relative"
            style={{ background: COLORS.bgGradient }}
          />

          {/* Footer Stats - Updated for the Gold Theme */}
          <div className="absolute bottom-10 left-0 w-full px-10 grid grid-cols-1 md:grid-cols-3 gap-8 z-10 pointer-events-none">
            <div className="border-l border-[#d4af37]/30 pl-6">
              <p className="text-[#d4af37] font-mono text-sm uppercase tracking-widest">Integrity</p>
              <h3 className="text-2xl font-bold mt-1">Tier-1 Security</h3>
            </div>
            <div className="border-l border-[#d4af37]/30 pl-6">
              <p className="text-[#d4af37] font-mono text-sm uppercase tracking-widest">Volume</p>
              <h3 className="text-2xl font-bold mt-1">$4.2T+ Annual Flow</h3>
            </div>
            <div className="border-l border-[#d4af37]/30 pl-6">
              <p className="text-[#d4af37] font-mono text-sm uppercase tracking-widest">Standard</p>
              <h3 className="text-2xl font-bold mt-1">ISO 20022 Ready</h3>
            </div>
          </div>
        </section>
      </div>
    );
  };

  export default App;

