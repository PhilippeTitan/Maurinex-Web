import React, { useEffect, useRef } from 'react';

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

export default function HeroBackground() {
  const wrapRef = useRef(null);
  const threeMountRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapRef.current;
    const mount = threeMountRef.current;
    if (!wrapper || !mount) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isMobile = () => window.matchMedia?.('(max-width: 1024px)').matches;
    if (prefersReduced || isMobile()) return;

    let cleanup = () => {};
    import('three').then((THREE) => {
      if (!wrapRef.current || !threeMountRef.current) return;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
      camera.position.set(0, 40, 120);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = 'heroCanvas heroCanvasThree';
      mount.appendChild(renderer.domElement);

      const count = 15000;
      const positions = new Float32Array(count * 3);
      const aspect = Math.max(1, (wrapper.clientWidth || 1) / (wrapper.clientHeight || 1));
      const cols = Math.round(clamp(Math.sqrt(count * aspect), 120, 260));
      const rows = Math.ceil(count / cols);

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        positions[i * 3] = (col - (cols - 1) / 2) * 2.5;
        positions[i * 3 + 1] = (row - (rows - 1) / 2) * 3.2;
        positions[i * 3 + 2] = 0;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const GOLD = [0.85, 0.65, 0.15];
      const MUTED = [0.4, 0.3, 0.1];

      const material = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          uniform float uTime;
          varying float vOpacity;
          varying vec3 vColor;
          void main() {
            vec3 pos = position;
            float d = distance(pos.xy, vec2(0.0));
            float wave = sin(pos.x * 0.1 - uTime * 1.8) * 4.0
                       + cos(pos.y * 0.12 + uTime * 1.2) * 3.0
                       + sin(d * 0.04 - uTime * 2.5) * 2.0;
            pos.z += wave;
            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = (900.0 / length(mvPosition.xyz)) * (0.8 + wave * 0.12);
            vColor = mix(vec3(${MUTED.join(',')}), vec3(${GOLD.join(',')}), clamp(wave / 5.0 + 0.5, 0.0, 1.0));
            vColor += sin(pos.x * 0.5 + uTime * 4.0) * 0.15;
            vOpacity = smoothstep(-10.0, 10.0, wave) * 0.7 + 0.3;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vOpacity;
          void main() {
            float r = distance(gl_PointCoord, vec2(0.5));
            if (r > 0.5) discard;
            float strength = pow(1.0 - (r * 2.0), 1.5);
            gl_FragColor = vec4(vColor, vOpacity * strength);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const points = new THREE.Points(geometry, material);
      points.rotation.x = -Math.PI / 3;
      scene.add(points);

      const resize = () => {
        const w = Math.max(1, wrapper.clientWidth);
        const h = Math.max(1, wrapper.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(wrapper);

      let raf = 0;
      const animate = () => {
        if (isMobile()) return;
        material.uniforms.uTime.value = performance.now() * 0.0005;
        points.rotation.z = performance.now() * 0.0005 * 0.03;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(animate);
      };
      raf = requestAnimationFrame(animate);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        try { if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement); } catch {}
      };
    });

    return () => cleanup();
  }, []);

  return (
    <div className="heroBg" ref={wrapRef} aria-hidden="true">
      <div className="heroThreeMount" ref={threeMountRef} />
    </div>
  );
}
