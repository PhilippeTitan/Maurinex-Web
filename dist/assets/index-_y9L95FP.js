import{a as m,j as e,R as H}from"./react-D1It5uYK.js";import{R as G}from"./react-dom-Condzv09.js";(function(){const o=document.createElement("link").relList;if(o&&o.supports&&o.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))n(i);new MutationObserver(i=>{for(const l of i)if(l.type==="childList")for(const t of l.addedNodes)t.tagName==="LINK"&&t.rel==="modulepreload"&&n(t)}).observe(document,{childList:!0,subtree:!0});function r(i){const l={};return i.integrity&&(l.integrity=i.integrity),i.referrerPolicy&&(l.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?l.credentials="include":i.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function n(i){if(i.ep)return;i.ep=!0;const l=r(i);fetch(i.href,l)}})();const $="modulepreload",Y=function(a){return"/"+a},I={},V=function(o,r,n){let i=Promise.resolve();if(r&&r.length>0){let t=function(c){return Promise.all(c.map(h=>Promise.resolve(h).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};document.getElementsByTagName("link");const s=document.querySelector("meta[property=csp-nonce]"),x=s?.nonce||s?.getAttribute("nonce");i=t(r.map(c=>{if(c=Y(c),c in I)return;I[c]=!0;const h=c.endsWith(".css"),d=h?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${c}"]${d}`))return;const p=document.createElement("link");if(p.rel=h?"stylesheet":$,h||(p.as="script"),p.crossOrigin="",p.href=c,x&&p.setAttribute("nonce",x),document.head.appendChild(p),h)return new Promise((g,u)=>{p.addEventListener("load",g),p.addEventListener("error",()=>u(new Error(`Unable to preload CSS for ${c}`)))})}))}function l(t){const s=new Event("vite:preloadError",{cancelable:!0});if(s.payload=t,window.dispatchEvent(s),!s.defaultPrevented)throw t}return i.then(t=>{for(const s of t||[])s.status==="rejected"&&l(s.reason);return o().catch(l)})},M=[{id:"maurair",index:"01",name:"MaurAIR",type:"Broadcast Automation",year:"2026",badge:"Launching May 20",desc:"Desktop app for automatic broadcast recording, renaming, and folder monitoring. Built for operators who need zero-friction capture pipelines.",stack:["Electron","Node.js","Folder Watcher","Tray UI"],url:null,accent:"#FFD700",accentDim:"rgba(255,215,0,0.08)"},{id:"maurflow",index:"02",name:"MaurFlow",type:"File Transfer Platform",year:"2025",badge:null,desc:"WeTransfer meets CloudConvert, hosted on Cloudflare R2. Presigned delivery, format conversion, and a brand identity built around deep navy, electric cyan, and gold.",stack:["Cloudflare R2","Conversion API","Presigned URLs","Custom UI"],url:null,accent:"#38BDF8",accentDim:"rgba(56,189,248,0.07)"},{id:"victoria",name:"Victoria's Platform",index:"03",type:"Author Website",year:"2025",badge:null,desc:"Full-stack author platform with a three-theme visual system, authenticated dashboard, and a content model built for long-form publishing.",stack:["Next.js 14","Neon Postgres","Prisma","NextAuth"],url:null,accent:"#C084FC",accentDim:"rgba(192,132,252,0.07)"},{id:"mccee",name:"MCCEE",index:"04",type:"Institution Website",year:"2025",badge:null,desc:"Maximalist luxury editorial site for an entrepreneurship institution. Twelve distinct program modules, custom CMS, multilingual architecture.",stack:["12 Program Modules","Custom CMS","Multilingual","Editorial Design"],url:null,accent:"#FFD700",accentDim:"rgba(255,215,0,0.08)"}],_=`url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;function q({project:a,rowIndex:o,isActive:r,onToggle:n}){const i=m.useRef(null),[l,t]=m.useState(0);return m.useEffect(()=>{t(r?i.current?.scrollHeight??0:0)},[r]),e.jsxs("article",{className:`row${r?" row--open":""}`,style:{"--a":a.accent,"--a-dim":a.accentDim,"--i":o},onClick:n,role:"button",tabIndex:0,onKeyDown:s=>(s.key==="Enter"||s.key===" ")&&n(),"aria-expanded":r,children:[e.jsx("div",{className:"row-bar","aria-hidden":"true"}),e.jsx("div",{className:"row-fill","aria-hidden":"true"}),e.jsxs("div",{className:"row-head",children:[e.jsx("span",{className:"row-index",children:a.index}),e.jsxs("div",{className:"row-identity",children:[e.jsx("h3",{className:"row-name",children:a.name}),e.jsx("span",{className:"row-type",children:a.type})]}),e.jsxs("div",{className:"row-meta",children:[a.badge&&e.jsx("span",{className:"row-badge",children:a.badge}),e.jsx("span",{className:"row-year",children:a.year})]}),e.jsx("div",{className:"row-toggle","aria-hidden":"true",children:e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 14 14",fill:"none",children:[e.jsx("line",{x1:"7",y1:"1",x2:"7",y2:"13",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",style:{transform:r?"scaleY(0)":"scaleY(1)",transformOrigin:"center",transition:"transform 0.3s"}}),e.jsx("line",{x1:"1",y1:"7",x2:"13",y2:"7",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round"})]})})]}),e.jsx("div",{className:"row-body",style:{height:l,overflow:"hidden",transition:"height 0.5s cubic-bezier(0.4,0,0.2,1)"},children:e.jsxs("div",{ref:i,className:"row-body-inner",children:[e.jsxs("div",{className:"row-body-left",children:[e.jsx("p",{className:"row-desc",children:a.desc}),e.jsx("div",{className:"row-actions",children:a.url?e.jsxs("a",{href:a.url,className:"row-cta",target:"_blank",rel:"noopener noreferrer",onClick:s=>s.stopPropagation(),children:["View Project ",e.jsx("span",{children:"→"})]}):e.jsx("span",{className:"row-cta-disabled",children:"↗ URL pending"})})]}),e.jsxs("div",{className:"row-body-right",children:[e.jsx("div",{className:"row-stack-label",children:"Stack"}),e.jsx("ul",{className:"row-stack",children:a.stack.map(s=>e.jsx("li",{children:s},s))})]})]})})]})}function U(){const[a,o]=m.useState(null),r=n=>o(i=>i===n?null:n);return m.useEffect(()=>{window.scrollTo(0,0)},[]),e.jsxs("div",{className:"wp",children:[e.jsx(D,{scrolled:!0,context:"work"}),e.jsx("div",{className:"wp-noise","aria-hidden":"true"}),e.jsx("div",{className:"wp-glow","aria-hidden":"true"}),e.jsxs("header",{className:"wp-header",style:{paddingTop:"140px"},children:[e.jsxs("div",{className:"wp-header-left",children:[e.jsxs("div",{className:"wp-eyebrow",children:[e.jsx("span",{className:"wp-eyebrow-line","aria-hidden":"true"}),e.jsx("span",{children:"Selected Work"}),e.jsx("span",{className:"wp-eyebrow-line wp-eyebrow-line--r","aria-hidden":"true"})]}),e.jsxs("h1",{className:"wp-title",children:["Things",e.jsx("br",{}),"I've built."]})]}),e.jsxs("div",{className:"wp-header-right",children:[e.jsx("p",{className:"wp-subtitle",children:"A growing record of shipped platforms, tools, and identities — each one handled end-to-end."}),e.jsxs("div",{className:"wp-stats",children:[e.jsxs("div",{className:"wp-stat",children:[e.jsx("span",{className:"wp-stat-n",children:M.length}),e.jsx("span",{className:"wp-stat-l",children:"Projects"})]}),e.jsx("div",{className:"wp-stat-div","aria-hidden":"true"}),e.jsxs("div",{className:"wp-stat",children:[e.jsx("span",{className:"wp-stat-n",children:"2"}),e.jsx("span",{className:"wp-stat-l",children:"Years Active"})]}),e.jsx("div",{className:"wp-stat-div","aria-hidden":"true"}),e.jsxs("div",{className:"wp-stat",children:[e.jsx("span",{className:"wp-stat-n",children:"1:1"}),e.jsx("span",{className:"wp-stat-l",children:"Direct Access"})]})]})]})]}),e.jsxs("div",{className:"wp-table-head","aria-hidden":"true",children:[e.jsx("span",{}),e.jsx("span",{children:"Project"}),e.jsx("span",{children:"Category"}),e.jsx("span",{children:"Year"}),e.jsx("span",{})]}),e.jsx("main",{className:"wp-rows",children:M.map((n,i)=>e.jsx(q,{project:n,rowIndex:i,isActive:a===n.id,onToggle:()=>r(n.id)},n.id))}),e.jsxs("footer",{className:"wp-foot",children:[e.jsx("div",{className:"wp-foot-line","aria-hidden":"true"}),e.jsxs("div",{className:"wp-foot-inner",children:[e.jsx("p",{children:"More work shipping soon."}),e.jsx("a",{href:"/#contact",children:"Start a project →"})]})]}),e.jsx("style",{children:`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .wp {
          position: relative; min-height: 100vh;
          background: #060606; color: #e0e0e0;
          font-family: 'Barlow Condensed', sans-serif;
          overflow-x: hidden;
        }
        .wp-noise {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image: ${_}; background-size: 256px; opacity: 0.025;
        }
        .wp-glow {
          position: fixed; top: -200px; left: 50%; transform: translateX(-50%);
          width: 800px; height: 500px; pointer-events: none; z-index: 0;
          background: radial-gradient(ellipse, rgba(255,215,0,0.04) 0%, transparent 65%);
        }

        /* NAV */
        /* Navbar is now handled by the shared component */

        /* HEADER */
        .wp-header {
          position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 64px; align-items: end;
          max-width: 1100px; margin: 0 auto;
          padding: 96px 48px 72px;
        }
        .wp-eyebrow {
          display: flex; align-items: center; gap: 12px;
          font-size: 10px; letter-spacing: 5px; text-transform: uppercase;
          color: #FFD700; opacity: 0.6; margin-bottom: 24px;
        }
        .wp-eyebrow-line {
          flex: 1; max-width: 40px; height: 1px;
          background: linear-gradient(90deg, transparent, #FFD70055);
        }
        .wp-eyebrow-line--r {
          background: linear-gradient(270deg, transparent, #FFD70055);
        }
        .wp-title {
          font-family: 'Josefin Sans', sans-serif;
          font-size: clamp(52px, 7vw, 88px); font-weight: 700;
          letter-spacing: 2px; text-transform: uppercase;
          color: #fff; line-height: 0.95;
        }
        .wp-subtitle {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 18px;
          color: #555; line-height: 1.75;
          margin-bottom: 48px; max-width: 380px;
        }
        .wp-stats { display: flex; align-items: center; gap: 28px; }
        .wp-stat { display: flex; flex-direction: column; gap: 5px; }
        .wp-stat-n {
          font-family: 'Josefin Sans', sans-serif;
          font-size: 30px; font-weight: 300; letter-spacing: 2px; color: #fff;
        }
        .wp-stat-l {
          font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #333;
        }
        .wp-stat-div { width: 1px; height: 36px; background: #161616; flex-shrink: 0; }

        /* TABLE HEADER */
        .wp-table-head {
          position: relative; z-index: 1;
          max-width: 1100px; margin: 0 auto; padding: 0 48px 12px;
          display: grid;
          grid-template-columns: 56px 1fr 200px 80px 48px;
          gap: 16px; align-items: center;
          border-bottom: 1px solid #0f0f0f;
        }
        .wp-table-head span {
          font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #222;
        }

        /* ROWS */
        .wp-rows {
          position: relative; z-index: 1;
          max-width: 1100px; margin: 0 auto; padding: 0 48px;
        }

        /* ROW */
        .row {
          position: relative; cursor: pointer; outline: none;
          border-bottom: 1px solid #0d0d0d;
          transition: border-color 0.2s;
          animation: rowIn 0.5s cubic-bezier(0.4,0,0.2,1) both;
          animation-delay: calc(var(--i, 0) * 60ms);
        }
        @keyframes rowIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .row:hover, .row--open { border-bottom-color: #1a1a1a; }
        .row:focus-visible { outline: 1px solid rgba(255,215,0,0.15); outline-offset: -1px; }

        .row-fill {
          position: absolute; inset: 0; z-index: 0; pointer-events: none;
          background: var(--a-dim); opacity: 0; transition: opacity 0.35s;
        }
        .row:hover .row-fill, .row--open .row-fill { opacity: 1; }

        .row-bar {
          position: absolute; left: 0; top: 0; bottom: 0; width: 2px; z-index: 2;
          background: var(--a);
          transform: scaleY(0); transform-origin: bottom;
          transition: transform 0.4s cubic-bezier(0.4,0,0.2,1);
        }
        .row--open .row-bar { transform: scaleY(1); }

        .row-head {
          position: relative; z-index: 1;
          display: grid;
          grid-template-columns: 56px 1fr 200px 80px 48px;
          gap: 16px; align-items: center;
          padding: 30px 0;
        }
        .row-index {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 13px;
          color: #222; padding-left: 16px; transition: color 0.2s;
        }
        .row:hover .row-index, .row--open .row-index { color: var(--a); }

        .row-identity { display: flex; flex-direction: column; gap: 6px; }
        .row-name {
          font-family: 'Josefin Sans', sans-serif;
          font-size: clamp(18px, 2.2vw, 26px); font-weight: 700;
          letter-spacing: 3px; text-transform: uppercase;
          color: #c8c8c8; transition: color 0.2s; line-height: 1;
        }
        .row:hover .row-name, .row--open .row-name { color: var(--a); }
        .row-type {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 13px; color: #333; transition: color 0.2s;
        }
        .row:hover .row-type, .row--open .row-type { color: #4a4a4a; }

        .row-meta { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
        .row-badge {
          font-size: 8px; letter-spacing: 2px; text-transform: uppercase;
          color: #FFD700; border: 1px solid rgba(255,215,0,0.18);
          padding: 3px 8px; border-radius: 1px; background: rgba(255,215,0,0.04);
        }
        .row-year { font-size: 11px; letter-spacing: 2px; color: #2a2a2a; }

        .row-toggle {
          color: #222; transition: color 0.2s, transform 0.3s;
          display: flex; align-items: center; justify-content: center;
        }
        .row:hover .row-toggle { color: #444; }
        .row--open .row-toggle { color: var(--a); transform: rotate(45deg); }

        /* BODY */
        .row-body { position: relative; z-index: 1; }
        .row-body-inner {
          display: grid; grid-template-columns: 1fr 220px;
          gap: 48px; padding: 4px 0 40px 72px;
        }
        .row-desc {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 18px; line-height: 1.85; color: #777; max-width: 480px;
        }
        .row-actions { margin-top: 28px; }
        .row-cta {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 11px; letter-spacing: 3px; text-transform: uppercase;
          color: var(--a); text-decoration: none;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          padding-bottom: 3px; transition: opacity 0.2s, border-color 0.2s;
        }
        .row-cta:hover { opacity: 0.7; border-color: var(--a); }
        .row-cta-disabled {
          font-size: 10px; letter-spacing: 3px; text-transform: uppercase; color: #1e1e1e;
        }
        .row-stack-label {
          font-size: 9px; letter-spacing: 4px; text-transform: uppercase;
          color: #222; margin-bottom: 14px;
        }
        .row-stack { list-style: none; display: flex; flex-direction: column; gap: 10px; }
        .row-stack li {
          font-size: 12px; letter-spacing: 1px; color: #3a3a3a;
          padding-left: 14px; position: relative;
        }
        .row-stack li::before { content: '—'; position: absolute; left: 0; color: #1e1e1e; }

        /* FOOTER */
        .wp-foot {
          position: relative; z-index: 1;
          max-width: 1100px; margin: 0 auto; padding: 0 48px 80px;
        }
        .wp-foot-line {
          height: 1px; margin-bottom: 36px;
          background: linear-gradient(90deg, rgba(255,215,0,0.15), #111 50%, transparent);
        }
        .wp-foot-inner { display: flex; align-items: center; justify-content: space-between; }
        .wp-foot-inner p {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 14px; color: #252525;
        }
        .wp-foot-inner a {
          font-size: 11px; letter-spacing: 3px; text-transform: uppercase;
          color: #444; text-decoration: none; transition: color 0.2s;
        }
        .wp-foot-inner a:hover { color: #FFD700; }

        /* MOBILE */
        @media (max-width: 768px) {
          .wp-nav { padding: 20px 24px; }
          .wp-nav-brand { display: none; }
          .wp-header { grid-template-columns: 1fr; gap: 40px; padding: 64px 24px 48px; }
          .wp-subtitle { margin-bottom: 32px; }
          .wp-table-head { display: none; }
          .wp-rows, .wp-foot { padding: 0 24px; }
          .wp-foot { padding-bottom: 60px; }
          .row-head { grid-template-columns: 36px 1fr 60px 32px; gap: 12px; }
          .row-meta { display: none; }
          .row-body-inner { grid-template-columns: 1fr; gap: 24px; padding-left: 48px; }
          .wp-stats { gap: 16px; }
        }
      `})]})}const K="/assets/Web%20Development-CV4Qfez2.webp",Z="/assets/Video%20Editing-Dc0TmoV9.webp",J="/assets/Brand%20_%20Identity-BiDNcL-k.jpeg",X="/assets/Streaming%20Setup-BThE2Opj.webp",Q="/assets/Tech%20Support-DZZU4WW7.webp",ee="/assets/Me-D1FfvrG0.webp",ae=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M5 12h14"}),e.jsx("path",{d:"m12 5 7 7-7 7"})]}),A=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{width:"20",height:"20",x:"2",y:"2",rx:"5",ry:"5"}),e.jsx("path",{d:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"}),e.jsx("line",{x1:"17.5",x2:"17.51",y1:"6.5",y2:"6.5"})]}),E=({size:a=24})=>e.jsx("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"})}),W=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"}),e.jsx("rect",{width:"4",height:"12",x:"2",y:"9"}),e.jsx("circle",{cx:"4",cy:"4",r:"2"})]}),L=({size:a=24})=>e.jsx("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"currentColor",children:e.jsx("path",{d:"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"})}),k=[{id:"web",icon:"⬡",title:"Web Development",tagline:"From landing pages to full platforms.",image:K,tiers:[{name:"Digital Presence",price:"Tier I",desc:"High-converting landing pages and portfolio sites.",features:["Custom Design System","Mobile Responsive","SEO Optimization","Basic CMS Integration"]},{name:"Full Platform",price:"Tier II",desc:"Scalable web applications and complex portals.",features:["Custom Backend / API","Advanced State Management","User Authentication","High-Performance Architecture"],highlight:!0}]},{id:"video",icon:"◈",title:"Video Editing",tagline:"Cuts that hold attention.",image:Z,tiers:[{name:"Social Engagement",price:"Tier I",desc:"Fast-paced, optimized cuts for TikTok, Reels, and Shorts.",features:["Dynamic Subtitles","Trend-focused pacing","Basic Color Correction","Quick Turnaround"]},{name:"Cinematic Broadcast",price:"Tier II",desc:"Long-form, broadcast-ready narrative editing.",features:["Advanced Color Grading","Sound Design & Mixing","Motion Graphics","Multi-cam Syncing"],highlight:!0}]},{id:"brand",icon:"◇",title:"Brand & Identity",tagline:"Visual systems that mean something.",image:J,tiers:[{name:"Core Identity",price:"Tier I",desc:"The foundational elements of your visual brand.",features:["Primary Logo Design","Color Palette","Typography Selection","Basic Brand Guidelines"]},{name:"Comprehensive System",price:"Tier II",desc:"A complete, adaptable visual language for all mediums.",features:["Logo Variations & Submarks","Custom Iconography","Social Media Kits","Extensive Brand Book"],highlight:!0}]},{id:"stream",icon:"◉",title:"Streaming Setup",tagline:"Broadcast-ready from day one.",image:X,tiers:[{name:"Creator Baseline",price:"Tier I",desc:"Professional overlay and scene configurations.",features:["Custom Overlays","Alert Configurations","Audio Routing Basic","OBS/Streamlabs Setup"]},{name:"Studio Grade",price:"Tier II",desc:"Advanced, multi-system setups for high-end production.",features:["Dual-PC Configuration","Advanced Audio Processing","Custom Stinger Transitions","Hardware Integrations"],highlight:!0}]},{id:"tech",icon:"⬢",title:"Tech Support",tagline:"Systems that stay running.",image:Q,tiers:[{name:"On-Demand Rescue",price:"Tier I",desc:"Rapid response for critical system failures.",features:["Priority Ticketing","Malware Removal","System Diagnostics","Data Recovery Basics"]},{name:"Dedicated Retainer",price:"Tier II",desc:"Proactive maintenance and ongoing system monitoring.",features:["Continuous Monitoring","Automated Backups","Security Patching","Direct Engineering Access"],highlight:!0}]}],se=[{step:"01",title:"You reach out",body:"Send a message via WhatsApp or email. Describe what you need — no formal brief required. We respond within 24 hours.",accent:"WhatsApp · Email"},{step:"02",title:"We scope it",body:"We align on deliverables, timeline, and the right service tier — Starter or Premium. You'll know exactly what you're getting before anything moves.",accent:"Starter Pack · Premium Pack"},{step:"03",title:"You pay to start",body:"Payment via MonCash or NatCash. A deposit unlocks the production window. Remaining balance on delivery.",accent:"MonCash · NatCash"},{step:"04",title:"We build & deliver",body:"Fast feedback loops. You review, request revisions within your tier, and we ship a clean handoff.",accent:"Revisions · Clean Handoff"}];function te(a,o,r){return Math.min(r,Math.max(o,a))}function ie(a){const o=m.useRef(null);return m.useEffect(()=>{const r=o.current;if(!r||!a)return;const n=new IntersectionObserver(([i])=>{i.isIntersecting&&(r.style.backgroundImage=`url(${a})`,n.disconnect())},{rootMargin:"200px"});return n.observe(r),()=>n.disconnect()},[a]),o}function ne(){const a=m.useRef(null),o=m.useRef(null);return m.useEffect(()=>{const r=a.current,n=o.current;if(!r||!n)return;const i=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,l=()=>window.matchMedia?.("(max-width: 1024px)").matches;if(i||l())return;let t=()=>{};return V(()=>import("./three-CIzvuMnW.js"),[]).then(s=>{if(!a.current||!o.current)return;const x=new s.Scene,c=new s.PerspectiveCamera(45,1,.1,1e3);c.position.set(0,40,120),c.lookAt(0,0,0);const h=new s.WebGLRenderer({antialias:!0,alpha:!0});h.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),h.setClearColor(0,0),h.domElement.className="heroCanvas heroCanvasThree",n.appendChild(h.domElement);const d=15e3,p=new Float32Array(d*3),g=Math.max(1,(r.clientWidth||1)/(r.clientHeight||1)),u=Math.round(te(Math.sqrt(d*g),120,260)),j=Math.ceil(d/u);for(let f=0;f<d;f++){const N=f%u,O=Math.floor(f/u);p[f*3]=(N-(u-1)/2)*2.5,p[f*3+1]=(O-(j-1)/2)*3.2,p[f*3+2]=0}const w=new s.BufferGeometry;w.setAttribute("position",new s.BufferAttribute(p,3));const R=[.85,.65,.15],F=[.4,.3,.1],b=new s.ShaderMaterial({uniforms:{uTime:{value:0}},vertexShader:`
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
          vColor = mix(vec3(${F.join(",")}), vec3(${R.join(",")}), clamp(wave / 5.0 + 0.5, 0.0, 1.0));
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
      `,transparent:!0,blending:s.AdditiveBlending,depthWrite:!1}),y=new s.Points(w,b);y.rotation.x=-Math.PI/3,x.add(y);const T=()=>{const f=Math.max(1,r.clientWidth),N=Math.max(1,r.clientHeight);c.aspect=f/N,c.updateProjectionMatrix(),h.setSize(f,N,!1)};T();const B=new ResizeObserver(T);B.observe(r);let S=0;const P=()=>{l()||(b.uniforms.uTime.value=performance.now()*5e-4,y.rotation.z=performance.now()*5e-4*.03,h.render(x,c),S=requestAnimationFrame(P))};S=requestAnimationFrame(P),t=()=>{cancelAnimationFrame(S),B.disconnect(),w.dispose(),b.dispose(),h.dispose();try{n.contains(h.domElement)&&n.removeChild(h.domElement)}catch{}}}),()=>t()},[]),e.jsx("div",{className:"heroBg",ref:a,"aria-hidden":"true",children:e.jsx("div",{className:"heroThreeMount",ref:o})})}function C({size:a="hero"}){const o=a==="nav"?"metallic-wordmark mx-nav":a==="footer"?"metallic-wordmark mx-footer":"h1-brand metallic-wordmark";return e.jsxs("span",{className:o,"aria-hidden":"true",children:[e.jsx("span",{className:"mx-letter mx-gold q-font",children:e.jsx("span",{className:"mx-fill",children:"M"})}),e.jsx("span",{className:"mx-letter mx-crimson mx-flipped-a q-font",children:e.jsx("span",{className:"mx-fill",children:"Λ"})}),e.jsx("span",{className:"mx-letter mx-gold a-font",children:e.jsx("span",{className:"mx-fill",children:"U"})}),e.jsx("span",{className:"mx-letter mx-gold a-font",children:e.jsx("span",{className:"mx-fill",children:"R"})}),e.jsx("span",{className:"mx-letter mx-crimson o-font",children:e.jsx("span",{className:"mx-fill",children:"I"})}),e.jsx("span",{className:"mx-letter mx-gold a-font",children:e.jsx("span",{className:"mx-fill",children:"N"})}),e.jsx("span",{className:"mx-letter mx-gold a-font",children:e.jsx("span",{className:"mx-fill",children:"E"})}),e.jsx("span",{className:"mx-letter mx-gold o-font",children:e.jsx("span",{className:"mx-fill",children:"X"})})]})}function v({href:a,label:o,className:r="",onClick:n,ariaLabel:i}){const l={className:`hudBtn ${r}`.trim(),"aria-label":i||o},t=e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"hudBrkt hudBrktTl","aria-hidden":"true"}),e.jsx("span",{className:"hudBrkt hudBrktTr","aria-hidden":"true"}),e.jsx("span",{className:"hudBrkt hudBrktBl","aria-hidden":"true"}),e.jsx("span",{className:"hudBrkt hudBrktBr","aria-hidden":"true"}),e.jsxs("span",{className:"hudCenter","aria-hidden":"true",children:[e.jsx("span",{className:"link-text",children:o}),e.jsx("svg",{viewBox:"0 0 24 24",width:"18",height:"18",className:"link-icon",children:e.jsx("path",{fill:"currentColor",d:"M12 2a10 10 0 1 0 10 10A10.012 10.012 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8a8.009 8.009 0 0 1-8 8Zm0-14a6 6 0 1 0 6 6a6.006 6.006 0 0 0-6-6Zm0 10a4 4 0 1 1 4-4a4.005 4.005 0 0 1-4 4Zm0-6a2 2 0 1 0 2 2a2 2 0 0 0-2-2Z"})})]}),e.jsx("span",{className:"hudBar","aria-hidden":"true"}),e.jsx("span",{className:"hudBarFill","aria-hidden":"true"}),e.jsx("span",{className:"hudScan","aria-hidden":"true"})]});return n?e.jsx("button",{...l,type:"button",onClick:n,children:t}):e.jsx("a",{...l,href:a,children:t})}function z({image:a}){const o=ie(a);return e.jsx("div",{className:"svcCardImg",ref:o})}function re(){const[a,o]=m.useState(null),[r,n]=m.useState(!1),i=k.find(s=>s.id===a),l=s=>{n(!0),setTimeout(()=>{o(s),n(!1),setTimeout(()=>{const x=document.querySelector(".svcTierGrid");if(!x)return;const c=document.querySelector(".navbar"),h=c?c.offsetHeight:0,d=x.getBoundingClientRect(),p=d.top+window.scrollY,g=d.height,u=window.innerHeight,j=h+(u-h)/2,w=p+g/2-j;window.scrollTo({top:w,behavior:"smooth"})},50)},180)},t=()=>{n(!0),setTimeout(()=>{o(null),n(!1),setTimeout(()=>{const s=document.querySelector(".svcCarousel");if(!s)return;const x=document.querySelector(".navbar"),c=x?x.offsetHeight:0,h=s.getBoundingClientRect(),d=h.top+window.scrollY,p=h.height,g=window.innerHeight,u=c+(g-c)/2,j=d+p/2-u;window.scrollTo({top:j,behavior:"smooth"})},50)},180)};return e.jsx("section",{className:"section servicesSection",id:"services","aria-label":"Services",children:e.jsxs("div",{className:"sectionInner",children:[e.jsx("div",{className:"svcHeader",children:e.jsxs("div",{children:[e.jsx("div",{className:"sectionKicker",children:"What we offer"}),e.jsx("h2",{className:"sectionTitle",children:a?e.jsxs("span",{className:"svcTitleActive",children:[e.jsx("span",{className:"svcTitleIcon",children:i?.icon}),i?.title]}):"Service Portals"})]})}),e.jsxs("div",{className:`svcBody ${r?"svcFadeOut":"svcFadeIn"}`,children:[!a&&e.jsx("div",{className:"svcCarousel",children:e.jsx("div",{className:"svcTrack",children:[...k,...k].map((s,x)=>e.jsxs("button",{onClick:()=>l(s.id),className:"svcCard",children:[e.jsx(z,{image:s.image}),e.jsx("div",{className:"svcCardInfo",children:e.jsxs("div",{className:"svcCardContent",children:[e.jsx("h3",{className:"svcCardTitle",children:s.title}),e.jsx("p",{className:"svcCardTag",children:s.tagline}),e.jsxs("div",{className:"svcCardPrompt",children:["TAP TO VIEW TIERS ",e.jsx(ae,{size:14})]})]})}),e.jsx("div",{className:"svcCardGlow"})]},`${s.id}-${x}`))})}),a&&i&&e.jsxs("div",{className:"svcTierView",children:[e.jsx("div",{className:"svcTierGrid",children:i.tiers.map((s,x)=>e.jsx("div",{className:`svcTier ${s.highlight?"svcTierPremium":""}`,children:e.jsxs("div",{className:"svcTierInner",children:[s.highlight&&e.jsx("div",{className:"svcTierBadge",children:"✦ Premium"}),e.jsxs("div",{className:"svcTierHead",children:[e.jsx("span",{className:"svcTierPrice",children:s.price}),e.jsx("h3",{className:"svcTierName",children:s.name}),e.jsx("p",{className:"svcTierDesc",children:s.desc})]}),e.jsx("ul",{className:"svcTierList",children:s.features.map(c=>e.jsxs("li",{children:[e.jsx("span",{className:"svcTierCheck","aria-hidden":"true",children:"◆"}),c]},c))}),e.jsx(v,{href:"#contact",label:s.highlight?"Select Premium":`Select ${s.price}`,className:`hudBtnTier ${s.highlight?"hudBtnTierPremium":""}`})]})},x))}),e.jsx("button",{className:"svcBackBtn",onClick:t,type:"button","aria-label":"Back to services",children:"← Back"})]})]}),e.jsxs("div",{className:"pay-section",children:[e.jsx("div",{className:"pay-section-grain"}),e.jsx("div",{className:"blob blob-mc"}),e.jsx("div",{className:"blob blob-nc"}),e.jsx("div",{className:"blob blob-gold"}),e.jsx("div",{className:"pay-section-label",children:"Send Payment"}),e.jsxs("div",{className:"pay-wrap",children:[e.jsxs("div",{className:"pay-card mc",children:[e.jsx("div",{className:"orb"}),e.jsx("div",{className:"pay-wm",children:"MON"}),e.jsxs("div",{className:"pay-top",children:[e.jsx("span",{className:"pay-badge",children:"MonCash"}),e.jsx("div",{className:"pay-dot-line"})]}),e.jsx("div",{className:"pay-num",children:"4605 6792"}),e.jsx("div",{className:"pay-sub",children:"Include your name in note"})]}),e.jsxs("div",{className:"pay-card nc",children:[e.jsx("div",{className:"orb"}),e.jsx("div",{className:"pay-wm",children:"NAT"}),e.jsxs("div",{className:"pay-top",children:[e.jsx("span",{className:"pay-badge",children:"NatCash"}),e.jsx("div",{className:"pay-dot-line"})]}),e.jsx("div",{className:"pay-num",children:"3544 6969"}),e.jsx("div",{className:"pay-sub",children:"Include your name in note"})]})]})]}),e.jsxs("div",{className:"howpay",children:[e.jsx("div",{className:"howpay-title",children:"Payment Procedure"}),e.jsxs("div",{className:"howpay-steps",children:[e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"01"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsxs("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{x:"2",y:"5",width:"20",height:"14",rx:"2"}),e.jsx("line",{x1:"2",y1:"10",x2:"22",y2:"10"})]})}),e.jsx("div",{className:"howpay-k",children:"Transfer Funds"}),e.jsx("div",{className:"howpay-v",children:"Send payment via MonCash or NatCash to our official accounts."})]}),e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"02"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsx("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"})})}),e.jsx("div",{className:"howpay-k",children:"Verify Receipt"}),e.jsxs("div",{className:"howpay-v",children:["Send a screenshot to WhatsApp: ",e.jsx("strong",{children:"+509 46056792"})," or email us."]})]}),e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"03"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsx("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3"})})}),e.jsx("div",{className:"howpay-k",children:"Lock in Window"}),e.jsx("div",{className:"howpay-v",children:"Once verified, your project is officially queued in our production calendar."})]})]})]})]})})}function oe(){const[a,o]=m.useState({name:"",email:"",service:"",message:""}),[r,n]=m.useState(!1),[i,l]=m.useState(!1),t=a.name||a.email||a.service||a.message,s=d=>p=>o(g=>({...g,[d]:p.target.value})),x=async d=>{d.preventDefault(),l(!0);try{await fetch("https://formspree.io/f/YOUR_FORM_ID",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(a)}),n(!0)}catch{l(!1)}},c=()=>{const d=[`Hi, I'm ${a.name||"a potential client"}.`,a.service?`I'm interested in: ${a.service}.`:"",a.message?`Here's what I need:
${a.message}`:""].filter(Boolean).join(`
`),p=`https://wa.me/50646056792?text=${encodeURIComponent(d)}`;window.open(p,"_blank","noopener")},h=[{label:"Instagram",handle:"@maurinex",href:"#",cls:"socialPortalInsta",icon:e.jsx(A,{size:20})},{label:"Twitter / X",handle:"@maurinex",href:"#",cls:"socialPortalTwitter",icon:e.jsx(E,{size:20})},{label:"LinkedIn",handle:"Melchi Maurice",href:"#",cls:"socialPortalLinkedin",icon:e.jsx(W,{size:20})}];return e.jsx("section",{className:"section ctaSection",id:"contact","aria-label":"Get in touch",children:e.jsxs("div",{className:"sectionInner ctaInner",children:[e.jsx("div",{className:"sectionKicker",children:"Ready?"}),e.jsx("h2",{className:"sectionTitle ctaTitle",children:"Let's build something."}),e.jsx("p",{className:"ctaBody",children:"Describe your idea — then choose how to send it."}),r?e.jsxs("div",{className:"ctaSent",children:[e.jsx("span",{className:"ctaSentIcon",children:"✦"}),e.jsx("p",{className:"ctaSentTitle",children:"Message received."}),e.jsx("p",{className:"ctaSentSub",children:"We'll get back to you within 24 hours."})]}):e.jsxs("div",{className:"ctaCompose",children:[e.jsxs("div",{className:"ctaFormRow",children:[e.jsxs("div",{className:"ctaFieldWrap",children:[e.jsx("label",{className:"ctaLabel",htmlFor:"cta-name",children:"Name"}),e.jsx("input",{id:"cta-name",className:"ctaInput",type:"text",placeholder:"Name",value:a.name,onChange:s("name")})]}),e.jsxs("div",{className:"ctaFieldWrap",children:[e.jsx("label",{className:"ctaLabel",htmlFor:"cta-email",children:"Email"}),e.jsx("input",{id:"cta-email",className:"ctaInput",type:"email",placeholder:"hello@example.com",value:a.email,onChange:s("email")})]})]}),e.jsxs("div",{className:"ctaFieldWrap",children:[e.jsx("label",{className:"ctaLabel",htmlFor:"cta-service",children:"Service"}),e.jsxs("select",{id:"cta-service",className:"ctaInput ctaSelect",value:a.service,onChange:s("service"),children:[e.jsx("option",{value:"",children:"Select a service…"}),e.jsx("option",{children:"Web Development"}),e.jsx("option",{children:"Video Editing"}),e.jsx("option",{children:"Brand & Identity"}),e.jsx("option",{children:"Streaming Setup"}),e.jsx("option",{children:"Tech Support"}),e.jsx("option",{children:"Other"})]})]}),e.jsxs("div",{className:"ctaFieldWrap",children:[e.jsx("label",{className:"ctaLabel",htmlFor:"cta-message",children:"Message"}),e.jsx("textarea",{id:"cta-message",className:"ctaInput ctaTextarea",placeholder:"Describe your idea — scope, timeline, budget…",value:a.message,onChange:s("message")})]}),e.jsxs("div",{className:`ctaChannels ${t?"ctaChannelsActive":""}`,children:[e.jsxs("div",{className:"ctaChannelsDivider",children:[e.jsx("span",{className:"socialPortalLine"}),e.jsx("span",{className:"socialPortalLabel",children:t?"send via":"or find me on"}),e.jsx("span",{className:"socialPortalLine"})]}),t?e.jsxs("div",{className:"ctaSendRow",children:[e.jsxs("button",{type:"button",className:"ctaSendBtn ctaSendEmail",onClick:x,disabled:i,children:[e.jsx("span",{className:"ctaSendBtnIcon",children:e.jsxs("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}),e.jsx("path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"})]})}),e.jsx("span",{className:"ctaSendBtnLabel",children:i?"Sending…":"Send via Email"}),e.jsx("span",{className:"ctaSendBtnSub",children:"maurinex.contact@gmail.com"})]}),e.jsxs("button",{type:"button",className:"ctaSendBtn ctaSendWA",onClick:c,children:[e.jsx("span",{className:"ctaSendBtnIcon",children:e.jsx(L,{size:18})}),e.jsx("span",{className:"ctaSendBtnLabel",children:"Send via WhatsApp"}),e.jsx("span",{className:"ctaSendBtnSub",children:"Opens with your message pre-filled"})]})]}):e.jsxs("div",{className:"socialPortalGrid",children:[e.jsxs("a",{href:"https://wa.me/50646056792",className:"socialPortalCard socialPortalWhatsapp",target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"socialPortalIcon",children:e.jsx(L,{size:20})}),e.jsx("span",{className:"socialPortalName",children:"WhatsApp"}),e.jsx("span",{className:"socialPortalHandle",children:"+509 46 05 6792"})]}),h.map(d=>e.jsxs("a",{href:d.href,className:`socialPortalCard ${d.cls}`,target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"socialPortalIcon",children:d.icon}),e.jsx("span",{className:"socialPortalName",children:d.label}),e.jsx("span",{className:"socialPortalHandle",children:d.handle})]},d.label))]})]})]})]})})}const D=({scrolled:a,context:o="home"})=>{const[r,n]=m.useState(!1),i=t=>o==="home"?t:`/${t}`,l=[{label:"About",href:"#about"},{label:"Work",href:"#work"},{label:"Services",href:"#services"},{label:"Contact",href:"#contact"}];return e.jsxs("nav",{className:`navbar ${a?"navScrolled":""}`,"aria-label":"Primary navigation",children:[e.jsxs("a",{className:"navBrand",href:"/","aria-label":"Maurinex Home",children:[e.jsx("img",{src:"/assets/img/logo.png",className:"navLogoMark",alt:"Maurinex Logo"}),e.jsx("span",{className:"navBrandText","aria-label":"Maurinex",children:e.jsx(C,{size:"nav"})})]}),e.jsx("div",{className:"navLinks",role:"list",children:l.map(t=>e.jsx("a",{href:i(t.href),className:"navLink",role:"listitem",children:t.label},t.href))}),e.jsx(v,{href:i("#contact"),label:"Get Started",className:"hudBtnNav"}),"...",e.jsxs("button",{className:`navBurger ${r?"navBurgerOpen":""}`,onClick:()=>n(!r),"aria-label":"Toggle menu",type:"button","aria-expanded":r,children:[e.jsx("span",{}),e.jsx("span",{}),e.jsx("span",{})]}),r&&e.jsxs("div",{className:"navMobile",role:"dialog","aria-modal":"true","aria-label":"Mobile menu",children:[e.jsx("button",{className:"navMobileClose",onClick:()=>n(!1),type:"button","aria-label":"Close menu",children:"✕"}),l.map(t=>e.jsx("a",{href:t.href,className:"navMobileLink",onClick:()=>n(!1),children:t.label},t.href)),e.jsx(v,{href:"#contact",label:"Get Started",className:"hudBtnMobileNav",onClick:()=>n(!1)})]})]})};function le(){const[a,o]=m.useState(window.location.pathname);return m.useEffect(()=>{const r=()=>o(window.location.pathname);return window.addEventListener("popstate",r),()=>window.removeEventListener("popstate",r)},[]),a==="/work"?e.jsx(U,{}):e.jsx(ce,{setPath:o})}function ce({setPath:a}){const[o,r]=m.useState(!1),[n,i]=m.useState(0),l=m.useRef(null);return m.useEffect(()=>{const t=()=>{const s=window.scrollY;r(s>40);const x=window.innerHeight,c=Math.min(1,Math.max(0,(s-x*.2)/(x*.7)));i(c)};return window.addEventListener("scroll",t,{passive:!0}),()=>window.removeEventListener("scroll",t)},[]),e.jsxs("div",{className:"app",children:[e.jsx(D,{scrolled:o}),e.jsxs("section",{className:"hero","aria-label":"Hero",ref:l,style:{filter:`blur(${n*12}px)`,opacity:1-n*.85,transform:`scale(${1-n*.04})`,pointerEvents:n>.8?"none":"auto"},children:[e.jsx(ne,{}),e.jsx("div",{className:"heroPattern","aria-hidden":"true"}),e.jsx("div",{className:"heroGlow","aria-hidden":"true"}),e.jsxs("div",{className:"heroContent",children:[e.jsx("div",{className:"heroEyebrow","aria-hidden":"true",children:e.jsx("span",{className:"heroSigil",children:"✦"})}),e.jsx("h1",{className:"heroTitle","aria-label":"Maurinex",children:e.jsx(C,{})}),e.jsxs("div",{className:"heroTagline","aria-label":"Services that reflect",children:[e.jsx("span",{className:"heroTagWord",children:"SERVICES"}),e.jsx("span",{className:"heroTagDot",children:"."}),e.jsx("span",{className:"heroTagWord",children:"THAT"}),e.jsx("span",{className:"heroTagDot",children:"."}),e.jsx("span",{className:"heroTagWord",children:"REFLECT"})]}),e.jsx("div",{className:"heroActions",children:e.jsx(v,{href:"#services",label:"SERVICES",className:"hudBtnHero"})})]}),e.jsxs("div",{className:"scrollHint","aria-hidden":"true",children:[e.jsx("span",{className:"scrollText",children:"Scroll"}),e.jsx("div",{className:"scrollLine"})]})]}),e.jsx("section",{className:"section aboutSection",id:"about","aria-label":"About",children:e.jsxs("div",{className:"sectionInner aboutInner",children:[e.jsxs("div",{className:"aboutLeft","aria-hidden":"true",children:[e.jsxs("div",{className:"svcCard aboutCard",children:[e.jsx(z,{image:ee}),e.jsx("div",{className:"svcCardGlow"})]}),e.jsx("div",{className:"aboutCornerTl"}),e.jsx("div",{className:"aboutCorner"}),e.jsxs("div",{className:"aboutFrameMeta",children:[e.jsx("span",{className:"aboutMetaName",children:"Melchisedek Maurice"}),e.jsx("span",{className:"aboutMetaRole",children:"Founder & Lead Developer"}),e.jsx("span",{children:"Port-au-Prince, Haiti"}),e.jsx("span",{children:"Est. 2023"})]})]}),e.jsxs("div",{className:"aboutRight",children:[e.jsx("div",{className:"sectionKicker",children:"About"}),e.jsx("h2",{className:"sectionTitle aboutTitle",children:"Melchisedek Philippe Maurice"}),e.jsxs("div",{className:"aboutBioBlock",children:[e.jsx("p",{className:"aboutBioLead",children:"Founder & Lead Developer — developer, video editor, and graphic designer. I built the Maurinex ecosystem."}),e.jsx("p",{className:"aboutBody",children:"3 years of experience shipping web platforms, video systems, broadcast tools, and brand identities. Everything handled directly by me — my services reflect you."})]}),e.jsxs("div",{className:"aboutStats",children:[e.jsxs("div",{className:"aboutStat",children:[e.jsx("span",{className:"aboutStatNum",children:"10+"}),e.jsx("span",{className:"aboutStatLabel",children:"Projects Shipped"})]}),e.jsxs("div",{className:"aboutStat",children:[e.jsx("span",{className:"aboutStatNum",children:"3"}),e.jsx("span",{className:"aboutStatLabel",children:"Years Experience"})]}),e.jsxs("div",{className:"aboutStat",children:[e.jsx("span",{className:"aboutStatNum",children:"1:1"}),e.jsx("span",{className:"aboutStatLabel",children:"Direct Access"})]})]}),e.jsxs("a",{className:"aboutArtLine",href:"https://instagram.com/philippedezign",target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"aboutArtLineLabel",children:"Graphic Design"}),e.jsx("span",{className:"aboutArtLineSep",children:"→"}),e.jsx("span",{className:"aboutArtLineHandle",children:"@philippedezign"})]}),e.jsx(v,{href:"#contact",label:"Contact Us",className:"hudBtnInline"})]})]})}),e.jsx("section",{className:"section howSection",id:"how","aria-label":"How we work",children:e.jsxs("div",{className:"sectionInner",children:[e.jsx("div",{className:"sectionKicker",children:"Process"}),e.jsx("h2",{className:"sectionTitle",children:"How we work"}),e.jsx("div",{className:"howGrid",children:se.map(t=>e.jsxs("article",{className:"howCard",children:[e.jsx("div",{className:"howStep","aria-hidden":"true",children:t.step}),e.jsx("h3",{className:"howTitle",children:t.title}),e.jsx("p",{className:"howBody",children:t.body}),e.jsx("div",{className:"howAccent",children:t.accent})]},t.step))})]})}),e.jsx(re,{}),e.jsx("section",{className:"section workSection",id:"work","aria-label":"Selected work",children:e.jsxs("div",{className:"sectionInner",children:[e.jsx("div",{className:"sectionKicker",children:"Portfolio"}),e.jsx("h2",{className:"sectionTitle",children:"Things I've built"}),e.jsx("p",{className:"workTeaser",children:"A growing record of shipped platforms, tools, and identities."}),e.jsx(v,{href:"/work",label:"View All Work",className:"hudBtnInline",onClick:t=>{t.preventDefault(),window.history.pushState({},"","/work"),a("/work")}})]})}),e.jsx(oe,{}),e.jsxs("footer",{className:"footer","aria-label":"Footer",children:[e.jsxs("div",{className:"footerInner",children:[e.jsxs("div",{className:"footerBrand",children:[e.jsx("span",{className:"footerLogo","aria-label":"Maurinex",children:e.jsx(C,{size:"footer"})}),e.jsx("p",{className:"footerBlurb",children:"Portfolio-first digital services. Clear offers, clean execution, fast turnaround."})]}),e.jsxs("div",{className:"footerCol",children:[e.jsx("div",{className:"footerColTitle",children:"Navigate"}),e.jsx("a",{href:"#about",children:"About"}),e.jsx("a",{href:"#work",children:"Work"}),e.jsx("a",{href:"#services",children:"Services"}),e.jsx("a",{href:"#contact",children:"Contact"})]}),e.jsxs("div",{className:"footerCol",children:[e.jsx("div",{className:"footerColTitle",children:"Legal"}),e.jsx("a",{href:"/legal/privacy/",children:"Privacy"}),e.jsx("a",{href:"/legal/terms/",children:"Terms"})]}),e.jsxs("div",{className:"footerCol",children:[e.jsx("div",{className:"footerColTitle",children:"Social"}),e.jsxs("div",{className:"footerSocial",children:[e.jsx("a",{href:"#","aria-label":"Instagram",children:e.jsx(A,{size:18})}),e.jsx("a",{href:"#","aria-label":"Twitter",children:e.jsx(E,{size:18})}),e.jsx("a",{href:"#","aria-label":"LinkedIn",children:e.jsx(W,{size:18})})]})]})]}),e.jsxs("div",{className:"footerBottom",children:[e.jsx("div",{className:"footerLine","aria-hidden":"true"}),e.jsx("div",{className:"footerCopy",children:"© 2026 Maurinex · Delmas, Haiti · All rights reserved."})]})]})]})}G.createRoot(document.getElementById("root")).render(e.jsx(H.StrictMode,{children:e.jsx(le,{})}));
