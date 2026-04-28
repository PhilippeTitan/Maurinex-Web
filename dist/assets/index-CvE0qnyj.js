import{a as x,j as e,R as H}from"./react-D1It5uYK.js";import{R as $}from"./react-dom-Condzv09.js";(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const t of document.querySelectorAll('link[rel="modulepreload"]'))o(t);new MutationObserver(t=>{for(const l of t)if(l.type==="childList")for(const r of l.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&o(r)}).observe(document,{childList:!0,subtree:!0});function i(t){const l={};return t.integrity&&(l.integrity=t.integrity),t.referrerPolicy&&(l.referrerPolicy=t.referrerPolicy),t.crossOrigin==="use-credentials"?l.credentials="include":t.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function o(t){if(t.ep)return;t.ep=!0;const l=i(t);fetch(t.href,l)}})();const V="modulepreload",_=function(a){return"/"+a},B={},Y=function(n,i,o){let t=Promise.resolve();if(i&&i.length>0){let r=function(c){return Promise.all(c.map(m=>Promise.resolve(m).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};document.getElementsByTagName("link");const s=document.querySelector("meta[property=csp-nonce]"),h=s?.nonce||s?.getAttribute("nonce");t=r(i.map(c=>{if(c=_(c),c in B)return;B[c]=!0;const m=c.endsWith(".css"),d=m?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${c}"]${d}`))return;const p=document.createElement("link");if(p.rel=m?"stylesheet":V,m||(p.as="script"),p.crossOrigin="",p.href=c,h&&p.setAttribute("nonce",h),document.head.appendChild(p),m)return new Promise((v,u)=>{p.addEventListener("load",v),p.addEventListener("error",()=>u(new Error(`Unable to preload CSS for ${c}`)))})}))}function l(r){const s=new Event("vite:preloadError",{cancelable:!0});if(s.payload=r,window.dispatchEvent(s),!s.defaultPrevented)throw r}return t.then(r=>{for(const s of r||[])s.status==="rejected"&&l(s.reason);return n().catch(l)})},A=[{id:"maurair",index:"01",name:"MaurAIR",type:"Broadcast Automation",year:"2026",badge:"Launching May 20",desc:"Desktop app for automatic broadcast recording, renaming, and folder monitoring. Built for operators who need zero-friction capture pipelines.",stack:["Electron","Node.js","Folder Watcher","Tray UI"],url:null,accent:"#FFD700",accentDim:"rgba(255,215,0,0.10)",imgClass:"wpCardImgMaurair",span:2},{id:"maurflow",index:"02",name:"MaurFlow",type:"File Transfer Platform",year:"2025",badge:null,desc:"WeTransfer meets CloudConvert, hosted on Cloudflare R2. Presigned delivery, format conversion, luxury UI.",stack:["Cloudflare R2","Conversion API","Presigned URLs"],url:null,accent:"#38BDF8",accentDim:"rgba(56,189,248,0.08)",imgClass:"wpCardImgMaurflow",span:1},{id:"victoria",name:"Victoria's Platform",index:"03",type:"Author Website",year:"2025",badge:null,desc:"Full-stack author platform with a three-theme visual system, authenticated dashboard, and long-form publishing.",stack:["Next.js 14","Neon Postgres","Prisma","NextAuth"],url:null,accent:"#C084FC",accentDim:"rgba(192,132,252,0.08)",imgClass:"wpCardImgVictoria",span:1},{id:"mccee",name:"MCCEE",index:"04",type:"Institution Website",year:"2025",badge:null,desc:"Maximalist luxury editorial site for an entrepreneurship institution. Twelve program modules, custom CMS, multilingual architecture.",stack:["12 Program Modules","Custom CMS","Multilingual"],url:null,accent:"#FFD700",accentDim:"rgba(255,215,0,0.08)",imgClass:"wpCardImgMccee",span:1},{id:"maurmarket",name:"MaurMarket",index:"05",type:"Marketplace Platform",year:"2026",badge:"In Development",desc:"Haitian marketplace with MonCash/NatCash payment integration. Listings, contact, and local payment flows.",stack:["MonCash","NatCash","React"],url:null,accent:"#4ADE80",accentDim:"rgba(74,222,128,0.07)",imgClass:"wpCardImgMarket",span:1}],q=`url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;function U({project:a,cardIndex:n}){const[i,o]=x.useState(!1);return e.jsxs("article",{className:`wpCard ${a.span===2?"wpCardWide":""} ${a.badge==="In Development"?"wpCardDim":""}`,style:{"--a":a.accent,"--a-dim":a.accentDim,"--i":n,gridColumn:a.span===2?"span 2":"span 1"},onMouseEnter:()=>o(!0),onMouseLeave:()=>o(!1),role:"article",children:[e.jsx("div",{className:"wpCardLaser","aria-hidden":"true"}),e.jsx("div",{className:`wpCardImg ${a.imgClass}`,"aria-hidden":"true",children:e.jsx("div",{className:"wpCardImgOverlay"})}),e.jsx("div",{className:"wpCardGlow","aria-hidden":"true"}),e.jsx("span",{className:"wpCardIndex","aria-hidden":"true",children:a.index}),a.badge&&e.jsx("div",{className:"wpCardBadge",children:a.badge}),e.jsx("div",{className:"wpCardInfo",children:e.jsxs("div",{className:"wpCardContent",children:[e.jsx("div",{className:"wpCardStack",children:a.stack.map(t=>e.jsx("span",{className:"wpCardChip",children:t},t))}),e.jsx("h3",{className:"wpCardTitle",children:a.name}),e.jsxs("p",{className:"wpCardTag",children:[a.type," · ",a.year]}),e.jsx("p",{className:"wpCardDesc",children:a.desc}),e.jsx("div",{className:"wpCardPrompt",children:a.url?e.jsxs("a",{href:a.url,className:"wpCardCta",target:"_blank",rel:"noopener noreferrer",onClick:t=>t.stopPropagation(),children:["View project",e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M5 12h14"}),e.jsx("path",{d:"m12 5 7 7-7 7"})]})]}):e.jsxs("span",{className:"wpCardCtaPending",children:["URL pending",e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:"12",height:"12",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("circle",{cx:"12",cy:"12",r:"10"}),e.jsx("polyline",{points:"12 6 12 12 16 14"})]})]})})]})})]})}function K({setPath:a}){x.useEffect(()=>{window.scrollTo(0,0)},[]);const n=i=>{i.preventDefault(),window.history.pushState({},"","/contact"),a?.("/contact")};return e.jsxs("div",{className:"wp",children:[e.jsx(T,{scrolled:!0,context:"work"}),e.jsx("div",{className:"wp-noise","aria-hidden":"true"}),e.jsx("div",{className:"wp-glow","aria-hidden":"true"}),e.jsxs("header",{className:"wp-header",children:[e.jsxs("div",{className:"wp-header-left",children:[e.jsxs("div",{className:"wp-eyebrow",children:[e.jsx("span",{className:"wp-eyebrow-line","aria-hidden":"true"}),e.jsx("span",{children:"Selected Work"}),e.jsx("span",{className:"wp-eyebrow-line wp-eyebrow-line--r","aria-hidden":"true"})]}),e.jsxs("h1",{className:"wp-title",children:["Things",e.jsx("br",{}),"I've built."]})]}),e.jsxs("div",{className:"wp-header-right",children:[e.jsx("p",{className:"wp-subtitle",children:"A growing record of shipped platforms, tools, and identities — each one handled end-to-end."}),e.jsxs("div",{className:"wp-stats",children:[e.jsxs("div",{className:"wp-stat",children:[e.jsx("span",{className:"wp-stat-n",children:A.length}),e.jsx("span",{className:"wp-stat-l",children:"Projects"})]}),e.jsx("div",{className:"wp-stat-div","aria-hidden":"true"}),e.jsxs("div",{className:"wp-stat",children:[e.jsx("span",{className:"wp-stat-n",children:"2"}),e.jsx("span",{className:"wp-stat-l",children:"Years Active"})]}),e.jsx("div",{className:"wp-stat-div","aria-hidden":"true"}),e.jsxs("div",{className:"wp-stat",children:[e.jsx("span",{className:"wp-stat-n",children:"1:1"}),e.jsx("span",{className:"wp-stat-l",children:"Direct Access"})]})]})]})]}),e.jsx("main",{className:"wpGrid",children:A.map((i,o)=>e.jsx(U,{project:i,cardIndex:o},i.id))}),e.jsxs("footer",{className:"wp-foot",children:[e.jsx("div",{className:"wp-foot-line","aria-hidden":"true"}),e.jsxs("div",{className:"wp-foot-inner",children:[e.jsx("p",{children:"More work shipping soon."}),e.jsx("a",{href:"/contact",onClick:n,children:"Start a project →"})]})]}),e.jsx("style",{children:`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .wp {
          position: relative; min-height: 100vh;
          background: #060606; color: #e0e0e0;
          font-family: 'Barlow Condensed', sans-serif;
          overflow-x: hidden;
        }
        .wp-noise {
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image: ${q}; background-size: 256px; opacity: 0.025;
        }
        .wp-glow {
          position: fixed; top: -200px; left: 50%; transform: translateX(-50%);
          width: 800px; height: 500px; pointer-events: none; z-index: 0;
          background: radial-gradient(ellipse, rgba(255,215,0,0.04) 0%, transparent 65%);
        }

        /* HEADER */
        .wp-header {
          position: relative; z-index: 1;
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 64px; align-items: end;
          max-width: 1200px; margin: 0 auto;
          padding: 140px 48px 72px;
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
        .wp-stat-l { font-size: 9px; letter-spacing: 3px; text-transform: uppercase; color: #333; }
        .wp-stat-div { width: 1px; height: 36px; background: #161616; flex-shrink: 0; }

        /* GRID */
        .wpGrid {
          position: relative; z-index: 1;
          max-width: 1200px; margin: 0 auto;
          padding: 0 48px 80px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        /* CARD */
        .wpCard {
          position: relative;
          height: 420px;
          background-color: #0e0e0e;
          border: 1px solid rgba(255, 215, 0, 0.12);
          overflow: hidden;
          cursor: pointer;
          animation: cardIn 0.6s cubic-bezier(0.4,0,0.2,1) both;
          animation-delay: calc(var(--i, 0) * 80ms);
          transition: border-color 0.4s ease, transform 0.4s ease, box-shadow 0.4s ease;
        }
        .wpCard:hover {
          border-color: rgba(255,215,0,0.3);
          transform: translateY(-4px);
          box-shadow: 0 24px 64px rgba(0,0,0,0.5), 0 0 0 1px var(--a-dim);
        }
        .wpCardWide { height: 360px; }
        .wpCardDim { opacity: 0.55; }
        .wpCardDim:hover { opacity: 0.75; }

        @keyframes cardIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* LASER */
        .wpCardLaser {
          position: absolute; inset: -150%; z-index: 0;
          background: conic-gradient(
            from 0deg,
            transparent 0%, transparent 20%,
            var(--a) 25%, var(--a) 35%,
            transparent 40%, transparent 70%,
            var(--a) 75%, var(--a) 85%,
            transparent 90%, transparent 100%
          );
          animation: rotateLaser 5s linear infinite;
          opacity: 0.15; filter: blur(8px);
          transition: opacity 0.4s ease;
          pointer-events: none;
        }
        .wpCard:hover .wpCardLaser { opacity: 0.35; }
        @keyframes rotateLaser {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        /* IMAGE */
        .wpCardImg {
          position: absolute; inset: 1px;
          background-size: cover; background-position: center;
          z-index: 1; transition: transform 0.7s ease;
        }
        .wpCard:hover .wpCardImg { transform: scale(1.03); }
        .wpCardImgOverlay {
          position: absolute; inset: 0;
          background: rgba(0,0,0,0.25);
          transition: background 0.5s ease;
        }
        .wpCard:hover .wpCardImgOverlay { background: rgba(0,0,0,0.1); }

        /* IMG VARIANTS */
        .wpCardImgMaurair  { background: linear-gradient(135deg, #110d00, #1e1500, #0d0900); }
        .wpCardImgMaurflow { background: linear-gradient(135deg, #00131e, #001e2e, #001420); }
        .wpCardImgVictoria { background: linear-gradient(135deg, #0e0616, #180924, #0d0516); }
        .wpCardImgMccee    { background: linear-gradient(135deg, #0e0a00, #1a1400, #0a0800); }
        .wpCardImgMarket   { background: linear-gradient(135deg, #00140a, #001e10, #000f08); }

        /* GLOW */
        .wpCardGlow {
          position: absolute; inset: 0; z-index: 5;
          background: radial-gradient(ellipse at 30% 80%, var(--a-dim) 0%, transparent 60%);
          opacity: 0; transition: opacity 0.5s ease; pointer-events: none;
        }
        .wpCard:hover .wpCardGlow { opacity: 1; }

        /* INDEX WATERMARK */
        .wpCardIndex {
          position: absolute; top: 16px; right: 20px; z-index: 8;
          font-family: 'Josefin Sans', sans-serif;
          font-size: 11px; letter-spacing: 4px; color: rgba(255,255,255,0.07);
          transition: color 0.3s;
          pointer-events: none;
          user-select: none;
        }
        .wpCard:hover .wpCardIndex { color: rgba(255,255,255,0.14); }

        /* BADGE */
        .wpCardBadge {
          position: absolute; top: 20px; left: 20px; z-index: 10;
          font-size: 8px; letter-spacing: 3px; text-transform: uppercase;
          color: var(--a);
          border: 1px solid color-mix(in srgb, var(--a) 25%, transparent);
          background: color-mix(in srgb, var(--a) 6%, transparent);
          padding: 4px 10px;
          pointer-events: none;
        }

        /* INFO */
        .wpCardInfo {
          position: absolute; bottom: 0; left: 0; right: 0; z-index: 10;
          padding: 40px 28px 28px;
          background: linear-gradient(to top,
            rgba(6,6,6,0.97) 0%,
            rgba(6,6,6,0.75) 55%,
            transparent 100%
          );
          border-top: 1px solid rgba(255,215,0,0.06);
        }
        .wpCardContent {
          transform: translateY(8px);
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .wpCard:hover .wpCardContent { transform: translateY(0); }

        /* STACK CHIPS */
        .wpCardStack {
          display: flex; flex-wrap: wrap; gap: 6px;
          margin-bottom: 14px;
          opacity: 0; transform: translateY(6px);
          transition: opacity 0.4s ease 0.05s, transform 0.4s ease 0.05s;
        }
        .wpCard:hover .wpCardStack { opacity: 1; transform: translateY(0); }
        .wpCardChip {
          font-size: 8px; letter-spacing: 2px; text-transform: uppercase;
          color: #444; border: 1px solid #1a1a1a;
          padding: 3px 8px;
        }

        /* TITLE */
        .wpCardTitle {
          font-family: 'Josefin Sans', sans-serif;
          font-size: clamp(22px, 2.5vw, 30px); font-weight: 700;
          letter-spacing: 3px; text-transform: uppercase;
          color: #d8d8d8; line-height: 1; margin-bottom: 6px;
          transition: color 0.3s;
        }
        .wpCardTitle::after {
          content: '';
          display: block;
          width: 24px; height: 2px;
          background: var(--a);
          margin-top: 10px;
          transition: width 0.5s cubic-bezier(0.22,1,0.36,1);
        }
        .wpCard:hover .wpCardTitle { color: #fff; }
        .wpCard:hover .wpCardTitle::after { width: 56px; }

        /* TAG */
        .wpCardTag {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-style: italic; font-size: 14px;
          color: color-mix(in srgb, var(--a) 60%, #888);
          margin-bottom: 10px;
        }

        /* DESC */
        .wpCardDesc {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 15px; line-height: 1.65; color: #3a3a3a;
          max-width: 500px;
          opacity: 0; transform: translateY(6px);
          transition: opacity 0.4s ease 0.08s, transform 0.4s ease 0.08s;
          margin-bottom: 16px;
        }
        .wpCard:hover .wpCardDesc { opacity: 1; transform: translateY(0); }

        /* PROMPT */
        .wpCardPrompt {
          opacity: 0; transform: translateX(-8px);
          transition: opacity 0.4s ease 0.12s, transform 0.4s ease 0.12s;
        }
        .wpCard:hover .wpCardPrompt { opacity: 1; transform: translateX(0); }
        .wpCardCta {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 10px; letter-spacing: 4px; text-transform: uppercase;
          color: var(--a); text-decoration: none;
          border-bottom: 1px solid color-mix(in srgb, var(--a) 30%, transparent);
          padding-bottom: 2px;
          transition: opacity 0.2s, border-color 0.2s;
        }
        .wpCardCta:hover { opacity: 0.75; }
        .wpCardCtaPending {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 10px; letter-spacing: 3px; text-transform: uppercase;
          color: #1e1e1e;
        }

        /* FOOTER */
        .wp-foot {
          position: relative; z-index: 1;
          max-width: 1200px; margin: 0 auto; padding: 0 48px 80px;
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
        @media (max-width: 900px) {
          .wpGrid { grid-template-columns: repeat(2, 1fr); }
          .wpCard[style*="span 2"] { grid-column: span 2; }
        }
        @media (max-width: 640px) {
          .wp-header {
            grid-template-columns: 1fr; gap: 40px;
            padding: 100px 24px 48px;
          }
          .wp-subtitle { margin-bottom: 32px; }
          .wpGrid { grid-template-columns: 1fr; padding: 0 24px 60px; }
          .wpCard[style*="span 2"],
          .wpCardWide { grid-column: span 1; height: 380px; }
          .wp-foot { padding: 0 24px 60px; }
        }
      `})]})}const E=({size:a=24})=>e.jsx("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"currentColor",children:e.jsx("path",{d:"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"})}),Z=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{width:"20",height:"20",x:"2",y:"2",rx:"5",ry:"5"}),e.jsx("path",{d:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"}),e.jsx("line",{x1:"17.5",x2:"17.51",y1:"6.5",y2:"6.5"})]}),X=({size:a=24})=>e.jsx("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"})}),J=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"}),e.jsx("rect",{width:"4",height:"12",x:"2",y:"9"}),e.jsx("circle",{cx:"4",cy:"4",r:"2"})]});function Q(){const[a,n]=x.useState({name:"",email:"",service:"",message:""}),[i,o]=x.useState(!1),[t,l]=x.useState(!1),r=a.name||a.email||a.service||a.message;x.useEffect(()=>{window.scrollTo(0,0)},[]);const s=d=>p=>n(v=>({...v,[d]:p.target.value})),h=async d=>{d.preventDefault(),l(!0);try{await fetch("https://formspree.io/f/YOUR_FORM_ID",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(a)}),o(!0)}catch{l(!1)}},c=()=>{const d=[`Hi, I'm ${a.name||"a potential client"}.`,a.service?`I'm interested in: ${a.service}.`:"",a.message?`Here's what I need:
${a.message}`:""].filter(Boolean).join(`
`),p=`https://wa.me/50646056792?text=${encodeURIComponent(d)}`;window.open(p,"_blank","noopener")},m=[{label:"Instagram",handle:"@maurinex",href:"#",cls:"socialPortalInsta",icon:e.jsx(Z,{size:20})},{label:"Twitter / X",handle:"@maurinex",href:"#",cls:"socialPortalTwitter",icon:e.jsx(X,{size:20})},{label:"LinkedIn",handle:"Melchi Maurice",href:"#",cls:"socialPortalLinkedin",icon:e.jsx(J,{size:20})}];return e.jsxs("div",{className:"page contactPage",children:[e.jsx(T,{scrolled:!0,context:"contact"}),e.jsx("section",{className:"section ctaSection",style:{paddingTop:"160px"},children:e.jsxs("div",{className:"sectionInner ctaInner",children:[e.jsx("div",{className:"sectionKicker",children:"Ready?"}),e.jsx("h2",{className:"sectionTitle ctaTitle",children:"Let's build something."}),e.jsx("p",{className:"ctaBody",children:"Describe your idea — then choose how to send it."}),i?e.jsxs("div",{className:"ctaSent",children:[e.jsx("span",{className:"ctaSentIcon",children:"✦"}),e.jsx("p",{className:"ctaSentTitle",children:"Message received."}),e.jsx("p",{className:"ctaSentSub",children:"We'll get back to you within 24 hours."})]}):e.jsxs("div",{className:"ctaCompose",children:[e.jsxs("div",{className:"ctaFormRow",children:[e.jsxs("div",{className:"ctaFieldWrap",children:[e.jsx("label",{className:"ctaLabel",htmlFor:"cta-name",children:"Name"}),e.jsx("input",{id:"cta-name",className:"ctaInput",type:"text",placeholder:"Name",value:a.name,onChange:s("name")})]}),e.jsxs("div",{className:"ctaFieldWrap",children:[e.jsx("label",{className:"ctaLabel",htmlFor:"cta-email",children:"Email"}),e.jsx("input",{id:"cta-email",className:"ctaInput",type:"email",placeholder:"hello@example.com",value:a.email,onChange:s("email")})]})]}),e.jsxs("div",{className:"ctaFieldWrap",children:[e.jsx("label",{className:"ctaLabel",htmlFor:"cta-service",children:"Service"}),e.jsxs("select",{id:"cta-service",className:"ctaInput ctaSelect",value:a.service,onChange:s("service"),children:[e.jsx("option",{value:"",children:"Select a service…"}),e.jsx("option",{children:"Web Development"}),e.jsx("option",{children:"Video Editing"}),e.jsx("option",{children:"Brand & Identity"}),e.jsx("option",{children:"Streaming Setup"}),e.jsx("option",{children:"Tech Support"}),e.jsx("option",{children:"Other"})]})]}),e.jsxs("div",{className:"ctaFieldWrap",children:[e.jsx("label",{className:"ctaLabel",htmlFor:"cta-message",children:"Message"}),e.jsx("textarea",{id:"cta-message",className:"ctaInput ctaTextarea",placeholder:"Describe your idea — scope, timeline, budget…",value:a.message,onChange:s("message")})]}),e.jsxs("div",{className:`ctaChannels ${r?"ctaChannelsActive":""}`,children:[e.jsxs("div",{className:"ctaChannelsDivider",children:[e.jsx("span",{className:"socialPortalLine"}),e.jsx("span",{className:"socialPortalLabel",children:r?"send via":"or find me on"}),e.jsx("span",{className:"socialPortalLine"})]}),r?e.jsxs("div",{className:"ctaSendRow",children:[e.jsxs("button",{type:"button",className:"ctaSendBtn ctaSendEmail",onClick:h,disabled:t,children:[e.jsx("span",{className:"ctaSendBtnIcon",children:e.jsxs("svg",{width:"18",height:"18",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}),e.jsx("path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"})]})}),e.jsx("span",{className:"ctaSendBtnLabel",children:t?"Sending…":"Send via Email"})]}),e.jsxs("button",{type:"button",className:"ctaSendBtn ctaSendWA",onClick:c,children:[e.jsx("span",{className:"ctaSendBtnIcon",children:e.jsx(E,{size:18})}),e.jsx("span",{className:"ctaSendBtnLabel",children:"Send via WhatsApp"})]})]}):e.jsxs("div",{className:"socialPortalGrid",children:[e.jsxs("a",{href:"https://wa.me/50646056792",className:"socialPortalCard socialPortalWhatsapp",target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"socialPortalIcon",children:e.jsx(E,{size:20})}),e.jsx("span",{className:"socialPortalName",children:"WhatsApp"}),e.jsx("span",{className:"socialPortalHandle",children:"+509 46 05 6792"})]}),m.map(d=>e.jsxs("a",{href:d.href,className:`socialPortalCard ${d.cls}`,target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"socialPortalIcon",children:d.icon}),e.jsx("span",{className:"socialPortalName",children:d.label}),e.jsx("span",{className:"socialPortalHandle",children:d.handle})]},d.label))]})]})]})]})})]})}const ee="/assets/Web%20Development-CV4Qfez2.webp",ae="/assets/Video%20Editing-Dc0TmoV9.webp",se="/assets/Brand%20_%20Identity-BiDNcL-k.jpeg",re="/assets/Streaming%20Setup-BThE2Opj.webp",te="/assets/Tech%20Support-DZZU4WW7.webp",ie="/assets/Me-D1FfvrG0.webp",w=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M5 12h14"}),e.jsx("path",{d:"m12 5 7 7-7 7"})]}),D=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{width:"20",height:"20",x:"2",y:"2",rx:"5",ry:"5"}),e.jsx("path",{d:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"}),e.jsx("line",{x1:"17.5",x2:"17.51",y1:"6.5",y2:"6.5"})]}),W=({size:a=24})=>e.jsx("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"})}),z=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"}),e.jsx("rect",{width:"4",height:"12",x:"2",y:"9"}),e.jsx("circle",{cx:"4",cy:"4",r:"2"})]}),ne=({size:a=24})=>e.jsx("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"currentColor",children:e.jsx("path",{d:"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"})}),S=[{id:"web",icon:"⬡",title:"Web Development",tagline:"From landing pages to full platforms.",image:ee,tiers:[{name:"Digital Presence",price:"Tier I",desc:"High-converting landing pages and portfolio sites.",features:["Custom Design System","Mobile Responsive","SEO Optimization","Basic CMS Integration"]},{name:"Full Platform",price:"Tier II",desc:"Scalable web applications and complex portals.",features:["Custom Backend / API","Advanced State Management","User Authentication","High-Performance Architecture"],highlight:!0}]},{id:"video",icon:"◈",title:"Video Editing",tagline:"Cuts that hold attention.",image:ae,tiers:[{name:"Social Engagement",price:"Tier I",desc:"Fast-paced, optimized cuts for TikTok, Reels, and Shorts.",features:["Dynamic Subtitles","Trend-focused pacing","Basic Color Correction","Quick Turnaround"]},{name:"Cinematic Broadcast",price:"Tier II",desc:"Long-form, broadcast-ready narrative editing.",features:["Advanced Color Grading","Sound Design & Mixing","Motion Graphics","Multi-cam Syncing"],highlight:!0}]},{id:"brand",icon:"◇",title:"Brand & Identity",tagline:"Visual systems that mean something.",image:se,tiers:[{name:"Core Identity",price:"Tier I",desc:"The foundational elements of your visual brand.",features:["Primary Logo Design","Color Palette","Typography Selection","Basic Brand Guidelines"]},{name:"Comprehensive System",price:"Tier II",desc:"A complete, adaptable visual language for all mediums.",features:["Logo Variations & Submarks","Custom Iconography","Social Media Kits","Extensive Brand Book"],highlight:!0}]},{id:"stream",icon:"◉",title:"Streaming Setup",tagline:"Broadcast-ready from day one.",image:re,tiers:[{name:"Creator Baseline",price:"Tier I",desc:"Professional overlay and scene configurations.",features:["Custom Overlays","Alert Configurations","Audio Routing Basic","OBS/Streamlabs Setup"]},{name:"Studio Grade",price:"Tier II",desc:"Advanced, multi-system setups for high-end production.",features:["Dual-PC Configuration","Advanced Audio Processing","Custom Stinger Transitions","Hardware Integrations"],highlight:!0}]},{id:"tech",icon:"⬢",title:"Tech Support",tagline:"Systems that stay running.",image:te,tiers:[{name:"On-Demand Rescue",price:"Tier I",desc:"Rapid response for critical system failures.",features:["Priority Ticketing","Malware Removal","System Diagnostics","Data Recovery Basics"]},{name:"Dedicated Retainer",price:"Tier II",desc:"Proactive maintenance and ongoing system monitoring.",features:["Continuous Monitoring","Automated Backups","Security Patching","Direct Engineering Access"],highlight:!0}]}],oe=[{step:"01",title:"You reach out",body:"Send a message via WhatsApp or email. Describe what you need — no formal brief required. We respond within 24 hours.",accent:"WhatsApp · Email"},{step:"02",title:"We scope it",body:"We align on deliverables, timeline, and the right service tier — Starter or Premium. You'll know exactly what you're getting before anything moves.",accent:"Starter Pack · Premium Pack"},{step:"03",title:"You pay to start",body:"Payment via MonCash or NatCash. A deposit unlocks the production window. Remaining balance on delivery.",accent:"MonCash · NatCash"},{step:"04",title:"We build & deliver",body:"Fast feedback loops. You review, request revisions within your tier, and we ship a clean handoff.",accent:"Revisions · Clean Handoff"}];function le(a,n,i){return Math.min(i,Math.max(n,a))}function ce(a){const n=x.useRef(null);return x.useEffect(()=>{const i=n.current;if(!i||!a)return;const o=new IntersectionObserver(([t])=>{t.isIntersecting&&(i.style.backgroundImage=`url(${a})`,o.disconnect())},{rootMargin:"200px"});return o.observe(i),()=>o.disconnect()},[a]),n}function de(){const a=x.useRef(null),n=x.useRef(null);return x.useEffect(()=>{const i=a.current,o=n.current;if(!i||!o)return;const t=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,l=()=>window.matchMedia?.("(max-width: 1024px)").matches;if(t||l())return;let r=()=>{};return Y(()=>import("./three-CIzvuMnW.js"),[]).then(s=>{if(!a.current||!n.current)return;const h=new s.Scene,c=new s.PerspectiveCamera(45,1,.1,1e3);c.position.set(0,40,120),c.lookAt(0,0,0);const m=new s.WebGLRenderer({antialias:!0,alpha:!0});m.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),m.setClearColor(0,0),m.domElement.className="heroCanvas heroCanvasThree",o.appendChild(m.domElement);const d=15e3,p=new Float32Array(d*3),v=Math.max(1,(i.clientWidth||1)/(i.clientHeight||1)),u=Math.round(le(Math.sqrt(d*v),120,260)),f=Math.ceil(d/u);for(let g=0;g<d;g++){const N=g%u,G=Math.floor(g/u);p[g*3]=(N-(u-1)/2)*2.5,p[g*3+1]=(G-(f-1)/2)*3.2,p[g*3+2]=0}const j=new s.BufferGeometry;j.setAttribute("position",new s.BufferAttribute(p,3));const F=[.85,.65,.15],O=[.4,.3,.1],C=new s.ShaderMaterial({uniforms:{uTime:{value:0}},vertexShader:`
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
          vColor = mix(vec3(${O.join(",")}), vec3(${F.join(",")}), clamp(wave / 5.0 + 0.5, 0.0, 1.0));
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
      `,transparent:!0,blending:s.AdditiveBlending,depthWrite:!1}),y=new s.Points(j,C);y.rotation.x=-Math.PI/3,h.add(y);const M=()=>{const g=Math.max(1,i.clientWidth),N=Math.max(1,i.clientHeight);c.aspect=g/N,c.updateProjectionMatrix(),m.setSize(g,N,!1)};M();const P=new ResizeObserver(M);P.observe(i);let k=0;const L=()=>{l()||(C.uniforms.uTime.value=performance.now()*5e-4,y.rotation.z=performance.now()*5e-4*.03,m.render(h,c),k=requestAnimationFrame(L))};k=requestAnimationFrame(L),r=()=>{cancelAnimationFrame(k),P.disconnect(),j.dispose(),C.dispose(),m.dispose();try{o.contains(m.domElement)&&o.removeChild(m.domElement)}catch{}}}),()=>r()},[]),e.jsx("div",{className:"heroBg",ref:a,"aria-hidden":"true",children:e.jsx("div",{className:"heroThreeMount",ref:n})})}function I({size:a="hero"}){const n=a==="nav"?"metallic-wordmark mx-nav":a==="footer"?"metallic-wordmark mx-footer":"h1-brand metallic-wordmark";return e.jsxs("span",{className:n,"aria-hidden":"true",children:[e.jsx("span",{className:"mx-letter mx-gold q-font",children:e.jsx("span",{className:"mx-fill",children:"M"})}),e.jsx("span",{className:"mx-letter mx-crimson mx-flipped-a q-font",children:e.jsx("span",{className:"mx-fill",children:"Λ"})}),e.jsx("span",{className:"mx-letter mx-gold a-font",children:e.jsx("span",{className:"mx-fill",children:"U"})}),e.jsx("span",{className:"mx-letter mx-gold a-font",children:e.jsx("span",{className:"mx-fill",children:"R"})}),e.jsx("span",{className:"mx-letter mx-crimson o-font",children:e.jsx("span",{className:"mx-fill",children:"I"})}),e.jsx("span",{className:"mx-letter mx-gold a-font",children:e.jsx("span",{className:"mx-fill",children:"N"})}),e.jsx("span",{className:"mx-letter mx-gold a-font",children:e.jsx("span",{className:"mx-fill",children:"E"})}),e.jsx("span",{className:"mx-letter mx-gold o-font",children:e.jsx("span",{className:"mx-fill",children:"X"})})]})}function b({href:a,label:n,className:i="",onClick:o,ariaLabel:t}){const l={className:`hudBtn ${i}`.trim(),"aria-label":t||n},r=e.jsxs(e.Fragment,{children:[e.jsx("span",{className:"hudBrkt hudBrktTl","aria-hidden":"true"}),e.jsx("span",{className:"hudBrkt hudBrktTr","aria-hidden":"true"}),e.jsx("span",{className:"hudBrkt hudBrktBl","aria-hidden":"true"}),e.jsx("span",{className:"hudBrkt hudBrktBr","aria-hidden":"true"}),e.jsxs("span",{className:"hudCenter","aria-hidden":"true",children:[e.jsx("span",{className:"link-text",children:n}),e.jsx("svg",{viewBox:"0 0 24 24",width:"18",height:"18",className:"link-icon",children:e.jsx("path",{fill:"currentColor",d:"M12 2a10 10 0 1 0 10 10A10.012 10.012 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8a8.009 8.009 0 0 1-8 8Zm0-14a6 6 0 1 0 6 6a6.006 6.006 0 0 0-6-6Zm0 10a4 4 0 1 1 4-4a4.005 4.005 0 0 1-4 4Zm0-6a2 2 0 1 0 2 2a2 2 0 0 0-2-2Z"})})]}),e.jsx("span",{className:"hudBar","aria-hidden":"true"}),e.jsx("span",{className:"hudBarFill","aria-hidden":"true"}),e.jsx("span",{className:"hudScan","aria-hidden":"true"})]});return o?e.jsx("button",{...l,type:"button",onClick:o,children:r}):e.jsx("a",{...l,href:a,children:r})}function R({image:a}){const n=ce(a);return e.jsx("div",{className:"svcCardImg",ref:n})}function he(){const[a,n]=x.useState(null),[i,o]=x.useState(!1),t=S.find(s=>s.id===a),l=s=>{o(!0),setTimeout(()=>{n(s),o(!1),setTimeout(()=>{const h=document.querySelector(".svcTierGrid");if(!h)return;const c=document.querySelector(".navbar"),m=c?c.offsetHeight:0,d=h.getBoundingClientRect(),p=d.top+window.scrollY,v=d.height,u=window.innerHeight,f=m+(u-m)/2,j=p+v/2-f;window.scrollTo({top:j,behavior:"smooth"})},50)},180)},r=()=>{o(!0),setTimeout(()=>{n(null),o(!1),setTimeout(()=>{const s=document.querySelector(".svcCarousel");if(!s)return;const h=document.querySelector(".navbar"),c=h?h.offsetHeight:0,m=s.getBoundingClientRect(),d=m.top+window.scrollY,p=m.height,v=window.innerHeight,u=c+(v-c)/2,f=d+p/2-u;window.scrollTo({top:f,behavior:"smooth"})},50)},180)};return e.jsx("section",{className:"section servicesSection",id:"services","aria-label":"Services",children:e.jsxs("div",{className:"sectionInner",children:[e.jsx("div",{className:"svcHeader",children:e.jsxs("div",{children:[e.jsx("div",{className:"sectionKicker",children:"What we offer"}),e.jsx("h2",{className:"sectionTitle",children:a?e.jsxs("span",{className:"svcTitleActive",children:[e.jsx("span",{className:"svcTitleIcon",children:t?.icon}),t?.title]}):"Service Portals"})]})}),e.jsxs("div",{className:`svcBody ${i?"svcFadeOut":"svcFadeIn"}`,children:[!a&&e.jsx("div",{className:"svcCarousel",children:e.jsx("div",{className:"svcTrack",children:[...S,...S].map((s,h)=>e.jsxs("button",{onClick:()=>l(s.id),className:"svcCard",children:[e.jsx(R,{image:s.image}),e.jsx("div",{className:"svcCardInfo",children:e.jsxs("div",{className:"svcCardContent",children:[e.jsx("h3",{className:"svcCardTitle",children:s.title}),e.jsx("p",{className:"svcCardTag",children:s.tagline}),e.jsxs("div",{className:"svcCardPrompt",children:["TAP TO VIEW TIERS ",e.jsx(w,{size:14})]})]})}),e.jsx("div",{className:"svcCardGlow"})]},`${s.id}-${h}`))})}),a&&t&&e.jsxs("div",{className:"svcTierView",children:[e.jsx("div",{className:"svcTierGrid",children:t.tiers.map((s,h)=>e.jsx("div",{className:`svcTier ${s.highlight?"svcTierPremium":""}`,children:e.jsxs("div",{className:"svcTierInner",children:[s.highlight&&e.jsx("div",{className:"svcTierBadge",children:"✦ Premium"}),e.jsxs("div",{className:"svcTierHead",children:[e.jsx("span",{className:"svcTierPrice",children:s.price}),e.jsx("h3",{className:"svcTierName",children:s.name}),e.jsx("p",{className:"svcTierDesc",children:s.desc})]}),e.jsx("ul",{className:"svcTierList",children:s.features.map(c=>e.jsxs("li",{children:[e.jsx("span",{className:"svcTierCheck","aria-hidden":"true",children:"◆"}),c]},c))}),e.jsx(b,{href:"#contact",label:s.highlight?"Select Premium":`Select ${s.price}`,className:`hudBtnTier ${s.highlight?"hudBtnTierPremium":""}`})]})},h))}),e.jsx("button",{className:"svcBackBtn",onClick:r,type:"button","aria-label":"Back to services",children:"← Back"})]})]}),e.jsxs("div",{className:"pay-section",children:[e.jsx("div",{className:"pay-section-grain"}),e.jsx("div",{className:"blob blob-mc"}),e.jsx("div",{className:"blob blob-nc"}),e.jsx("div",{className:"blob blob-gold"}),e.jsx("div",{className:"pay-section-label",children:"Send Payment"}),e.jsxs("div",{className:"pay-wrap",children:[e.jsxs("div",{className:"pay-card mc",children:[e.jsx("div",{className:"orb"}),e.jsx("div",{className:"pay-wm",children:"MON"}),e.jsxs("div",{className:"pay-top",children:[e.jsx("span",{className:"pay-badge",children:"MonCash"}),e.jsx("div",{className:"pay-dot-line"})]}),e.jsx("div",{className:"pay-num",children:"4605 6792"}),e.jsx("div",{className:"pay-sub",children:"Include your name in note"})]}),e.jsxs("div",{className:"pay-card nc",children:[e.jsx("div",{className:"orb"}),e.jsx("div",{className:"pay-wm",children:"NAT"}),e.jsxs("div",{className:"pay-top",children:[e.jsx("span",{className:"pay-badge",children:"NatCash"}),e.jsx("div",{className:"pay-dot-line"})]}),e.jsx("div",{className:"pay-num",children:"3544 6969"}),e.jsx("div",{className:"pay-sub",children:"Include your name in note"})]})]})]}),e.jsxs("div",{className:"howpay",children:[e.jsx("div",{className:"howpay-title",children:"Payment Procedure"}),e.jsxs("div",{className:"howpay-steps",children:[e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"01"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsxs("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{x:"2",y:"5",width:"20",height:"14",rx:"2"}),e.jsx("line",{x1:"2",y1:"10",x2:"22",y2:"10"})]})}),e.jsx("div",{className:"howpay-k",children:"Transfer Funds"}),e.jsx("div",{className:"howpay-v",children:"Send payment via MonCash or NatCash to our official accounts."})]}),e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"02"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsx("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"})})}),e.jsx("div",{className:"howpay-k",children:"Verify Receipt"}),e.jsxs("div",{className:"howpay-v",children:["Send a screenshot to WhatsApp: ",e.jsx("strong",{children:"+509 46056792"})," or email us."]})]}),e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"03"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsx("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3"})})}),e.jsx("div",{className:"howpay-k",children:"Lock in Window"}),e.jsx("div",{className:"howpay-v",children:"Once verified, your project is officially queued in our production calendar."})]})]})]})]})})}const T=({scrolled:a,context:n="home"})=>{const[i,o]=x.useState(!1),t=(r,s)=>{if(r.preventDefault(),window.location.pathname!=="/")window.history.pushState({},"","/"),window.dispatchEvent(new PopStateEvent("popstate")),setTimeout(()=>{const h=document.getElementById(s.replace("#",""));h&&h.scrollIntoView({behavior:"smooth"})},100);else{const h=document.getElementById(s.replace("#",""));h&&h.scrollIntoView({behavior:"smooth"})}o(!1)},l=[{label:"About",href:"#about"},{label:"Work",href:"#work"},{label:"Services",href:"#services"},{label:"Contact",href:"#contact"}];return e.jsxs("nav",{className:`navbar ${a?"navScrolled":""}`,"aria-label":"Primary navigation",children:[e.jsxs("a",{className:"navBrand",href:"/","aria-label":"Maurinex Home",children:[e.jsx("img",{src:"/assets/img/logo.png",className:"navLogoMark",alt:"Maurinex Logo"}),e.jsx("span",{className:"navBrandText","aria-label":"Maurinex",children:e.jsx(I,{size:"nav"})})]}),e.jsx("div",{className:"navLinks",role:"list",children:l.map(r=>e.jsx("a",{href:r.href,className:"navLink",onClick:s=>t(s,r.href),role:"listitem",children:r.label},r.href))}),e.jsx(b,{href:"#contact",onClick:r=>t(r,"#contact"),label:"Get Started",className:"hudBtnNav"}),e.jsxs("button",{className:`navBurger ${i?"navBurgerOpen":""}`,onClick:()=>o(!i),"aria-label":"Toggle menu",type:"button","aria-expanded":i,children:[e.jsx("span",{}),e.jsx("span",{}),e.jsx("span",{})]}),i&&e.jsxs("div",{className:"navMobile",role:"dialog","aria-modal":"true","aria-label":"Mobile menu",children:[e.jsx("button",{className:"navMobileClose",onClick:()=>o(!1),type:"button","aria-label":"Close menu",children:"✕"}),l.map(r=>e.jsx("a",{href:r.href,className:"navMobileLink",onClick:s=>t(s,r.href),children:r.label},r.href)),e.jsx(b,{href:"#contact",label:"Get Started",className:"hudBtnMobileNav",onClick:r=>t(r,"#contact")})]})]})};function me(){const[a,n]=x.useState(window.location.pathname);return x.useEffect(()=>{const i=()=>n(window.location.pathname);return window.addEventListener("popstate",i),()=>window.removeEventListener("popstate",i)},[]),a==="/work"?e.jsx(K,{setPath:n}):a==="/contact"?e.jsx(Q,{setPath:n}):e.jsx(pe,{setPath:n})}function pe({setPath:a}){const[n,i]=x.useState(!1),[o,t]=x.useState(0),l=x.useRef(null);return x.useEffect(()=>{const r=()=>{const s=window.scrollY;i(s>40);const h=window.innerHeight,c=Math.min(1,Math.max(0,(s-h*.2)/(h*.7)));t(c)};return window.addEventListener("scroll",r,{passive:!0}),()=>window.removeEventListener("scroll",r)},[]),e.jsxs("div",{className:"app",children:[e.jsx(T,{scrolled:n}),e.jsxs("section",{className:"hero","aria-label":"Hero",ref:l,style:{filter:`blur(${o*12}px)`,opacity:1-o*.85,transform:`scale(${1-o*.04})`,pointerEvents:o>.8?"none":"auto"},children:[e.jsx(de,{}),e.jsx("div",{className:"heroPattern","aria-hidden":"true"}),e.jsx("div",{className:"heroGlow","aria-hidden":"true"}),e.jsxs("div",{className:"heroContent",children:[e.jsx("div",{className:"heroEyebrow","aria-hidden":"true",children:e.jsx("span",{className:"heroSigil",children:"✦"})}),e.jsx("h1",{className:"heroTitle","aria-label":"Maurinex",children:e.jsx(I,{})}),e.jsxs("div",{className:"heroTagline","aria-label":"Services that reflect",children:[e.jsx("span",{className:"heroTagWord",children:"SERVICES"}),e.jsx("span",{className:"heroTagDot",children:"."}),e.jsx("span",{className:"heroTagWord",children:"THAT"}),e.jsx("span",{className:"heroTagDot",children:"."}),e.jsx("span",{className:"heroTagWord",children:"REFLECT"})]}),e.jsx("div",{className:"heroActions",children:e.jsx(b,{href:"#services",label:"SERVICES",className:"hudBtnHero"})})]}),e.jsxs("div",{className:"scrollHint","aria-hidden":"true",children:[e.jsx("span",{className:"scrollText",children:"Scroll"}),e.jsx("div",{className:"scrollLine"})]})]}),e.jsx("section",{className:"section aboutSection",id:"about","aria-label":"About",children:e.jsxs("div",{className:"sectionInner aboutInner",children:[e.jsxs("div",{className:"aboutLeft","aria-hidden":"true",children:[e.jsxs("div",{className:"svcCard aboutCard",children:[e.jsx(R,{image:ie}),e.jsx("div",{className:"svcCardGlow"})]}),e.jsx("div",{className:"aboutCornerTl"}),e.jsx("div",{className:"aboutCorner"}),e.jsxs("div",{className:"aboutFrameMeta",children:[e.jsx("span",{className:"aboutMetaName",children:"Melchisedek Maurice"}),e.jsx("span",{className:"aboutMetaRole",children:"Founder & Lead Developer"}),e.jsx("span",{children:"Port-au-Prince, Haiti"}),e.jsx("span",{children:"Est. 2023"})]})]}),e.jsxs("div",{className:"aboutRight",children:[e.jsx("div",{className:"sectionKicker",children:"About"}),e.jsx("h2",{className:"sectionTitle aboutTitle",children:"Melchisedek Philippe Maurice"}),e.jsxs("div",{className:"aboutBioBlock",children:[e.jsx("p",{className:"aboutBioLead",children:"Founder & Lead Developer — developer, video editor, and graphic designer. I built the Maurinex ecosystem."}),e.jsx("p",{className:"aboutBody",children:"3 years of experience shipping web platforms, video systems, broadcast tools, and brand identities. Everything handled directly by me — my services reflect you."})]}),e.jsxs("div",{className:"aboutStats",children:[e.jsxs("div",{className:"aboutStat",children:[e.jsx("span",{className:"aboutStatNum",children:"10+"}),e.jsx("span",{className:"aboutStatLabel",children:"Projects Shipped"})]}),e.jsxs("div",{className:"aboutStat",children:[e.jsx("span",{className:"aboutStatNum",children:"3"}),e.jsx("span",{className:"aboutStatLabel",children:"Years Experience"})]}),e.jsxs("div",{className:"aboutStat",children:[e.jsx("span",{className:"aboutStatNum",children:"1:1"}),e.jsx("span",{className:"aboutStatLabel",children:"Direct Access"})]})]})]})]})}),e.jsx("section",{className:"section howSection",id:"how","aria-label":"How we work",children:e.jsxs("div",{className:"sectionInner",children:[e.jsx("div",{className:"sectionKicker",children:"Process"}),e.jsx("h2",{className:"sectionTitle",children:"How we work"}),e.jsx("div",{className:"howGrid",children:oe.map(r=>e.jsxs("article",{className:"howCard",children:[e.jsx("div",{className:"howStep","aria-hidden":"true",children:r.step}),e.jsx("h3",{className:"howTitle",children:r.title}),e.jsx("p",{className:"howBody",children:r.body}),e.jsx("div",{className:"howAccent",children:r.accent})]},r.step))})]})}),e.jsx(he,{}),e.jsx("section",{className:"section workSection",id:"work","aria-label":"Selected work",children:e.jsxs("div",{className:"sectionInner",children:[e.jsx("div",{className:"sectionKicker",children:"Portfolio"}),e.jsx("h2",{className:"sectionTitle",children:"Things I've built"}),e.jsx("p",{className:"workTeaser",children:"A growing record of shipped platforms, tools, and identities."}),e.jsxs("div",{className:"workPortalGrid",children:[e.jsxs("button",{className:"workCard",onClick:r=>{r.preventDefault(),window.history.pushState({},"","/work"),a("/work")},"aria-label":"MaurAIR — Full-stack booking platform",children:[e.jsx("div",{className:"workCardImg workCardImgMaurair"}),e.jsx("div",{className:"workCardGlow"}),e.jsx("div",{className:"workCardInfo",children:e.jsxs("div",{className:"workCardContent",children:[e.jsx("h3",{className:"workCardTitle",children:"MaurAIR"}),e.jsx("p",{className:"workCardTag",children:"Full-stack booking platform"}),e.jsxs("div",{className:"workCardPrompt",children:["View case study ",e.jsx(w,{size:14})]})]})})]}),e.jsxs("button",{className:"workCard",onClick:r=>{r.preventDefault(),window.history.pushState({},"","/work"),a("/work")},"aria-label":"Nexus Brand — Visual identity & brand book",children:[e.jsx("div",{className:"workCardImg workCardImgNexus"}),e.jsx("div",{className:"workCardGlow"}),e.jsx("div",{className:"workCardInfo",children:e.jsxs("div",{className:"workCardContent",children:[e.jsx("h3",{className:"workCardTitle",children:"Nexus Brand"}),e.jsx("p",{className:"workCardTag",children:"Visual identity & brand book"}),e.jsxs("div",{className:"workCardPrompt",children:["View case study ",e.jsx(w,{size:14})]})]})})]}),e.jsxs("div",{className:"workCard workCardPlaceholder","aria-hidden":"true",children:[e.jsx("div",{className:"workCardGlow"}),e.jsx("div",{className:"workCardInfo",children:e.jsxs("div",{className:"workCardContent",children:[e.jsx("h3",{className:"workCardTitle workCardTitleMuted",children:"More soon"}),e.jsx("p",{className:"workCardTag",children:"Portfolio growing"})]})})]})]}),e.jsxs("button",{className:"workViewAll",onClick:r=>{r.preventDefault(),window.history.pushState({},"","/work"),a("/work")},children:["View all work ",e.jsx(w,{size:14})]})]})}),e.jsx("section",{className:"section ctaSection",id:"contact","aria-label":"Get in touch",children:e.jsxs("div",{className:"sectionInner",children:[e.jsx("div",{className:"sectionKicker",children:"Ready?"}),e.jsx("h2",{className:"sectionTitle",children:"Let's build something."}),e.jsx("p",{className:"workTeaser",children:"Describe your idea — then choose how to reach me."}),e.jsxs("div",{className:"ctaPortalGrid",children:[e.jsxs("button",{className:"ctaCard",onClick:r=>{r.preventDefault(),window.history.pushState({},"","/contact"),a("/contact")},"aria-label":"Open contact form",children:[e.jsx("div",{className:"ctaCardGlow"}),e.jsx("div",{className:"ctaCardInner",children:e.jsxs("div",{className:"ctaCardContent",children:[e.jsx("div",{className:"ctaCardIcon",children:e.jsxs("svg",{width:"28",height:"28",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.5",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{width:"20",height:"16",x:"2",y:"4",rx:"2"}),e.jsx("path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"})]})}),e.jsx("div",{className:"ctaCardChannel",children:"Form & Email"}),e.jsx("h3",{className:"ctaCardTitle",children:"Contact Form"}),e.jsx("p",{className:"ctaCardDesc",children:"Describe your project — scope, timeline, budget."}),e.jsxs("div",{className:"ctaCardPrompt",children:["Open portal ",e.jsx(w,{size:14})]})]})})]}),e.jsxs("a",{className:"ctaCard",href:"https://wa.me/50646056792",target:"_blank",rel:"noopener noreferrer","aria-label":"Contact via WhatsApp",children:[e.jsx("div",{className:"ctaCardGlow"}),e.jsx("div",{className:"ctaCardInner",children:e.jsxs("div",{className:"ctaCardContent",children:[e.jsx("div",{className:"ctaCardIcon",children:e.jsx("svg",{width:"28",height:"28",viewBox:"0 0 24 24",fill:"currentColor",children:e.jsx("path",{d:"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"})})}),e.jsx("div",{className:"ctaCardChannel",children:"Instant Message"}),e.jsx("h3",{className:"ctaCardTitle",children:"WhatsApp"}),e.jsx("p",{className:"ctaCardDesc",children:"Fast reply. Opens with your message pre-filled."}),e.jsxs("div",{className:"ctaCardPrompt",children:["Open chat ",e.jsx(w,{size:14})]})]})})]})]}),e.jsxs("div",{className:"ctaPortalDivider",children:[e.jsx("span",{className:"socialPortalLine"}),e.jsx("span",{className:"socialPortalLabel",children:"or find me on"}),e.jsx("span",{className:"socialPortalLine"})]}),e.jsxs("div",{className:"ctaSocialRow",children:[e.jsxs("a",{href:"https://wa.me/50646056792",className:"ctaSocialCard",target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"ctaSocialIcon",children:e.jsx(ne,{size:18})}),e.jsx("span",{className:"ctaSocialName",children:"WhatsApp"}),e.jsx("span",{className:"ctaSocialHandle",children:"+509 46 05 6792"})]}),e.jsxs("a",{href:"#",className:"ctaSocialCard",target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"ctaSocialIcon",children:e.jsx(D,{size:18})}),e.jsx("span",{className:"ctaSocialName",children:"Instagram"}),e.jsx("span",{className:"ctaSocialHandle",children:"@maurinex"})]}),e.jsxs("a",{href:"#",className:"ctaSocialCard",target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"ctaSocialIcon",children:e.jsx(W,{size:18})}),e.jsx("span",{className:"ctaSocialName",children:"Twitter / X"}),e.jsx("span",{className:"ctaSocialHandle",children:"@maurinex"})]}),e.jsxs("a",{href:"#",className:"ctaSocialCard",target:"_blank",rel:"noopener noreferrer",children:[e.jsx("span",{className:"ctaSocialIcon",children:e.jsx(z,{size:18})}),e.jsx("span",{className:"ctaSocialName",children:"LinkedIn"}),e.jsx("span",{className:"ctaSocialHandle",children:"Melchi Maurice"})]})]})]})}),e.jsxs("footer",{className:"footer","aria-label":"Footer",children:[e.jsxs("div",{className:"footerInner",children:[e.jsxs("div",{className:"footerBrand",children:[e.jsx("span",{className:"footerLogo","aria-label":"Maurinex",children:e.jsx(I,{size:"footer"})}),e.jsx("p",{className:"footerBlurb",children:"Portfolio-first digital services. Clear offers, clean execution, fast turnaround."})]}),e.jsxs("div",{className:"footerCol",children:[e.jsx("div",{className:"footerColTitle",children:"Navigate"}),e.jsx("a",{href:"#about",children:"About"}),e.jsx("a",{href:"#work",children:"Work"}),e.jsx("a",{href:"#services",children:"Services"}),e.jsx("a",{href:"#contact",children:"Contact"})]}),e.jsxs("div",{className:"footerCol",children:[e.jsx("div",{className:"footerColTitle",children:"Legal"}),e.jsx("a",{href:"/legal/privacy/",children:"Privacy"}),e.jsx("a",{href:"/legal/terms/",children:"Terms"})]}),e.jsxs("div",{className:"footerCol",children:[e.jsx("div",{className:"footerColTitle",children:"Social"}),e.jsxs("div",{className:"footerSocial",children:[e.jsx("a",{href:"#","aria-label":"Instagram",children:e.jsx(D,{size:18})}),e.jsx("a",{href:"#","aria-label":"Twitter",children:e.jsx(W,{size:18})}),e.jsx("a",{href:"#","aria-label":"LinkedIn",children:e.jsx(z,{size:18})})]})]})]}),e.jsxs("div",{className:"footerBottom",children:[e.jsx("div",{className:"footerLine","aria-hidden":"true"}),e.jsx("div",{className:"footerCopy",children:"© 2026 Maurinex · Delmas, Haiti · All rights reserved."})]})]})]})}$.createRoot(document.getElementById("root")).render(e.jsx(H.StrictMode,{children:e.jsx(me,{})}));
