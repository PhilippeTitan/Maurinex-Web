import{_ as S}from"./index-BAtay_b-.js";import{a as h,j as P}from"./react-D1It5uYK.js";import"./react-dom-Danqav3g.js";function B(r,i,o){return Math.min(o,Math.max(i,r))}function W(){const r=h.useRef(null),i=h.useRef(null);return h.useEffect(()=>{const o=r.current,s=i.current;if(!o||!s)return;const _=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,w=()=>window.matchMedia?.("(max-width: 1024px)").matches;if(_||w())return;let x=()=>{};return S(()=>import("./three-CIzvuMnW.js"),[]).then(n=>{if(!r.current||!i.current)return;const M=new n.Scene,a=new n.PerspectiveCamera(45,1,.1,1e3);a.position.set(0,40,120),a.lookAt(0,0,0);const t=new n.WebGLRenderer({antialias:!0,alpha:!0});t.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),t.setClearColor(0,0),t.domElement.className="heroCanvas heroCanvasThree",s.appendChild(t.domElement);const c=15e3,l=new Float32Array(c*3),A=Math.max(1,(o.clientWidth||1)/(o.clientHeight||1)),m=Math.round(B(Math.sqrt(c*A),120,260)),j=Math.ceil(c/m);for(let e=0;e<c;e++){const d=e%m,O=Math.floor(e/m);l[e*3]=(d-(m-1)/2)*2.5,l[e*3+1]=(O-(j-1)/2)*3.2,l[e*3+2]=0}const u=new n.BufferGeometry;u.setAttribute("position",new n.BufferAttribute(l,3));const b=[.85,.65,.15],z=[.4,.3,.1],p=new n.ShaderMaterial({uniforms:{uTime:{value:0}},vertexShader:`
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
            vColor = mix(vec3(${z.join(",")}), vec3(${b.join(",")}), clamp(wave / 5.0 + 0.5, 0.0, 1.0));
            vColor += sin(pos.x * 0.5 + uTime * 4.0) * 0.15;
            vOpacity = smoothstep(-10.0, 10.0, wave) * 0.7 + 0.3;
            gl_Position = projectionMatrix * mvPosition;
          }
        `,fragmentShader:`
          varying vec3 vColor;
          varying float vOpacity;
          void main() {
            float r = distance(gl_PointCoord, vec2(0.5));
            if (r > 0.5) discard;
            float strength = pow(1.0 - (r * 2.0), 1.5);
            gl_FragColor = vec4(vColor, vOpacity * strength);
          }
        `,transparent:!0,blending:n.AdditiveBlending,depthWrite:!1}),v=new n.Points(u,p);v.rotation.x=-Math.PI/3,M.add(v);const g=()=>{const e=Math.max(1,o.clientWidth),d=Math.max(1,o.clientHeight);a.aspect=e/d,a.updateProjectionMatrix(),t.setSize(e,d,!1)};g();const y=new ResizeObserver(g);y.observe(o);let f=0;const C=()=>{w()||(p.uniforms.uTime.value=performance.now()*5e-4,v.rotation.z=performance.now()*5e-4*.03,t.render(M,a),f=requestAnimationFrame(C))};f=requestAnimationFrame(C),x=()=>{cancelAnimationFrame(f),y.disconnect(),u.dispose(),p.dispose(),t.dispose();try{s.contains(t.domElement)&&s.removeChild(t.domElement)}catch{}}}),()=>x()},[]),P.jsx("div",{className:"heroBg",ref:r,"aria-hidden":"true",children:P.jsx("div",{className:"heroThreeMount",ref:i})})}export{W as default};
