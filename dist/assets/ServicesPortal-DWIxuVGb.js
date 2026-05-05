import{a as x,j as e,R as T}from"./react-D1It5uYK.js";import{u as z,H as P}from"./index-BAtay_b-.js";import{W as I,V as F,S as R,T as $}from"./Tech Support-JA1xrZRz.js";import"./react-dom-Danqav3g.js";const g=[{id:"web",icon:"⬡",title:"Web & Identity",tagline:"Built together. Looks like it.",image:I,tiers:[{name:"Brand Only",price:"Starter",priceRange:"$80 – $200",desc:"You need an identity. No site yet.",features:["Brand naming options tailored to your vision","Logo design + variants","Color palette (HEX/RGB/CMYK)","Typography selection and hierarchy","Instagram, TikTok, Facebook — created and linked to your email & WhatsApp"]},{name:"Web + Identity",price:"Starter Bundle",priceRange:"$350 – $600",desc:"Brand and site built together from zero.",inheritLabel:"Everything in Brand Only",features:["Static landing page built around your identity","Mobile-responsive design","Clean UI/UX","Contact integration","Lightweight backend"],highlight:!0},{name:"Full Platform",price:"Premium",priceRange:"$1,000 – $3,000+",desc:"A complete brand ecosystem and a site that actually does something.",phoenix:!0,inheritLabel:"Everything in Web + Identity",features:["YouTube, Twitch, X — setup + linked","Auto DMs configured all platforms","Banner templates — all formats","User authentication + accounts","Dynamic content + data storage","Product store + payment processing","Brand PDF — guidelines + tech handoff"]}]},{id:"video",icon:"◈",title:"Video Editing",tagline:"Cuts that hold attention.",image:F,tiers:[{name:"Starter Pack",price:"Starter",priceRange:"$150 – $400",desc:"Clean edit for straightforward content.",features:["Footage selection and organization","Single camera edit","Color grading and correction","Audio cleanup and leveling","Basic titles and lower thirds","Single format export (16:9)"]},{name:"Premium Pack",price:"Premium",priceRange:"$400 – $900",desc:"Full production for brand-facing content.",features:["Everything in Starter Pack","Multi-camera synchronization","Custom motion graphics and animated elements","Advanced sound design and SFX","Multi-format export (16:9, 9:16, 1:1)","Pacing and retention optimization","Branded PDF — full project breakdown + delivery notes"],highlight:!0}]},{id:"stream",icon:"◉",title:"Streaming Setup",tagline:"Go live without the guesswork.",image:R,tiers:[{name:"Solo Stream",price:"Starter",priceRange:"$140 – $180",desc:"One person, one setup, go live across all platforms.",features:["Gear assessment and setup evaluation","OBS installation and configuration","Camera and audio signal calibration","Live platform connection (YouTube, Twitch, Facebook, etc.)","Full signal routing — mic, cam, audio, PC all working together"]},{name:"Full Broadcast",price:"Premium",priceRange:"$300 – $500",desc:"Full show infrastructure for 2+ creators.",features:["Everything in Solo Stream","Multi-camera and microphone routing","Co-host signal configuration","Scene design and switching logic","MaurAIR integration — auto recording, file renaming, organized by name/date/time","Branded PDF — full setup documentation + tips to level up"],highlight:!0}]},{id:"tech",icon:"⬢",title:"Tech Support",tagline:"Systems that stay running.",image:$,tiers:[{name:"Full System Checkup",price:"Premium",priceRange:"$100 – $200",desc:"Hardware assessment + software optimization, all in one.",features:["Hardware health assessment — CPU, RAM, GPU, battery, storage","Driver and OS updates","Bloatware removal and app cleanup","Right apps installed for your workflow","Browser and software optimization","Quality of life improvements","Branded PDF — full hardware report + software changes + recommendations","1 free remote follow-up session included"],highlight:!0}]}],H=({size:a=24})=>e.jsxs("svg",{xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("path",{d:"M5 12h14"}),e.jsx("path",{d:"m12 5 7 7-7 7"})]});function E(a){const r=x.useRef(null);return x.useEffect(()=>{const t=r.current;if(!t||!a)return;const c=new IntersectionObserver(([l])=>{if(l.isIntersecting){if(t.dataset.bgLoaded===a){t.classList.add("mxBgLoaded"),t.classList.remove("mxSkeleton"),c.disconnect();return}t.classList.add("mxSkeleton");const s=new Image;s.onload=()=>{t.style.backgroundImage=`url(${a})`,t.dataset.bgLoaded=a,t.classList.add("mxBgLoaded"),t.classList.remove("mxSkeleton")},s.onerror=()=>{t.classList.remove("mxSkeleton")},s.src=a,c.disconnect()}},{rootMargin:"200px"});return c.observe(t),()=>c.disconnect()},[a]),r}function A({image:a}){const r=E(a);return e.jsx("div",{className:"svcCardImg mxSkeleton",ref:r})}const u=[{pct:40,dots:5,filled:2},{pct:60,dots:5,filled:3},{pct:90,dots:5,filled:4}],M=()=>e.jsxs("svg",{viewBox:"0 0 10 10",width:"14",height:"14",className:"svcTierCheck","aria-hidden":"true",children:[e.jsx("rect",{x:"1.5",y:"1.5",width:"7",height:"7",rx:"1",fill:"none",stroke:"rgba(180,190,220,0.4)",strokeWidth:"1.2"}),e.jsx("circle",{cx:"5",cy:"5",r:"1.5",fill:"rgba(180,190,220,0.55)"})]}),S=()=>e.jsxs("svg",{viewBox:"0 0 10 10",width:"14",height:"14",className:"svcTierCheck","aria-hidden":"true",children:[e.jsx("rect",{x:"1.5",y:"1.5",width:"7",height:"7",rx:"1",fill:"none",stroke:"rgba(212,168,67,0.55)",strokeWidth:"1.2"}),e.jsx("circle",{cx:"5",cy:"5",r:"1.5",fill:"rgba(212,168,67,0.75)"})]});function B(a){document.body.style.overflow="",document.body.style.position="",document.body.style.top="",document.body.style.width="";const r=a?`?service=${encodeURIComponent(a)}`:"";window.history.pushState({},"",`/contact${r}`);try{window.dispatchEvent(new PopStateEvent("popstate"))}catch{window.dispatchEvent(new Event("popstate"))}}function C({tier:a,serviceId:r,capPct:t,capDots:c,capDotsFilled:l,tierIndex:s,t:o}){const d=!!a.highlight,p=s>0&&a.inheritLabel||null;return e.jsxs("div",{className:d?"svcTier svcTierPremium":"svcTier",children:[e.jsx("div",{className:"svcTierInner","aria-hidden":"true"}),e.jsxs("div",{className:"svcTierHead",children:[e.jsx("div",{className:"svcTierChainHole","aria-hidden":"true"}),e.jsxs("div",{className:"svcTierPlate",children:[e.jsx("div",{className:"svcTierScanLines","aria-hidden":"true"}),d&&e.jsx("div",{className:"svcTierShine","aria-hidden":"true"}),e.jsx("div",{className:"svcTierNotchFill","aria-hidden":"true"}),e.jsx("div",{className:"svcTierNotchBorder","aria-hidden":"true"}),e.jsxs("div",{className:"svcTierPlateContent",children:[e.jsxs("div",{className:"svcTierID",children:[o("ui.tier")," 0",s+1]}),d&&e.jsx("span",{className:"svcTierBadge",children:o("svc.badge.premium")}),e.jsx("div",{className:"svcTierPriceFrom",children:o("ui.startingAt")}),e.jsx("div",{className:"svcTierPriceVal",children:a.priceRange}),e.jsx("div",{className:"svcTierName",children:a.name}),e.jsx("p",{className:"svcTierDesc",style:{fontSize:"13px",color:"rgba(255,255,255,0.38)",lineHeight:"1.55"},children:a.desc})]})]})]}),e.jsxs("div",{className:"svcTierCta",children:[e.jsx(P,{label:o("ui.buy"),className:d?"hudBtnTier hudBtnTierPremium":"hudBtnTier",onClick:()=>B(r)}),e.jsx("div",{className:"svcTierCtaNote",children:t>=90?"Limited — 1 spot available":t>=50?"No upfront commitment":"Open — no waitlist"})]}),e.jsxs("div",{className:"svcTierList",style:{overflowY:"auto",maxHeight:"260px"},children:[p&&e.jsxs("div",{className:"svcTierInherit",children:[e.jsx("svg",{width:"10",height:"10",viewBox:"0 0 10 10",fill:"none","aria-hidden":"true",children:e.jsx("path",{d:"M1 5h8M6 2l3 3-3 3",stroke:"rgba(212,168,67,0.6)",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})}),p]}),e.jsx("div",{className:"svcTierListLabel",children:p?"Also includes":"What's included"}),e.jsx("ul",{className:"svcTierItems",children:a.features.map((v,i)=>e.jsxs("li",{children:[d?e.jsx(S,{}):e.jsx(M,{}),v]},i))})]})]})}function D({tier:a,serviceId:r,tierIndex:t,t:c}){return e.jsxs("div",{style:{position:"relative",flexShrink:0},children:[e.jsx("style",{children:`
        .fcard {
          width: 320px; position: relative; flex-shrink: 0;
          display: flex; flex-direction: column;
          background: #0a0602;
          border: 1px solid rgba(220,100,20,0.3);
          overflow: hidden;
          font-family: var(--ff-ui);
        }
        .fcard-fire-laser {
          position: absolute; inset: -140%; z-index: 0;
          background: conic-gradient(from 0deg, transparent 0%, transparent 18%, #ff6a00 22%, #ff8c00 28%, #ffa500 33%, transparent 38%, transparent 62%, #ff4500 66%, #ff6a00 72%, #ff8c00 78%, transparent 82%, transparent 100%);
          animation: fireLaser 3s linear infinite;
          opacity: 0.55; filter: blur(7px);
        }
        @keyframes fireLaser { to { transform: rotate(360deg); } }
        .fcard-inner-cover { position: absolute; inset: 2px; background: #0a0602; z-index: 1; }
        .fcard > *:not(.fcard-fire-laser):not(.fcard-inner-cover) { position: relative; z-index: 2; }
        .fcard-head { display: flex; flex-direction: column; align-items: center; }
        .fcard-chain-hole {
          width: 12px; height: 12px; border-radius: 50%;
          background: #080401;
          border: 1.5px solid rgba(220,100,20,0.5);
          margin-bottom: -1px; z-index: 3; position: relative;
          box-shadow: inset 0 1px 3px rgba(0,0,0,1), 0 0 0 2px rgba(220,100,20,0.15), 0 0 8px rgba(200,80,10,0.2);
        }
        .fcard-plate {
          width: 100%; position: relative; overflow: hidden;
          border-bottom: 1px solid rgba(220,90,10,0.2);
          background: linear-gradient(160deg, #110601 0%, #1a0a02 14%, #220d03 28%, #130702 42%, #1e0c03 56%, #110601 70%, #190b03 85%, #110601 100%);
          clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
        }
        .fcard-plate::before {
          content: ''; position: absolute; inset: 0;
          background-image: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(255,100,0,0.025) 3px, rgba(255,100,0,0.025) 4px);
          pointer-events: none; z-index: 1;
        }
        .fcard-notch-fill {
          position: absolute; top: 0; right: 0; width: 18px; height: 18px;
          background: #050301; clip-path: polygon(100% 0, 0 0, 100% 100%); z-index: 4;
        }
        .fcard-notch-border {
          position: absolute; top: 0; right: 0; width: 0; height: 0;
          border-top: 19px solid rgba(220,90,10,0.4);
          border-left: 19px solid transparent; z-index: 5;
        }
        .fcard-plate-shine {
          position: absolute; inset: 0; overflow: hidden;
          clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
          z-index: 3; pointer-events: none;
        }
        .fcard-plate-shine::after {
          content: ''; position: absolute; top: -100%; left: -60%; width: 40%; height: 300%;
          background: linear-gradient(105deg, transparent 0%, rgba(255,160,40,0) 35%, rgba(255,160,40,0.1) 48%, rgba(255,200,80,0.18) 50%, rgba(255,160,40,0.1) 52%, rgba(255,160,40,0) 65%, transparent 100%);
          animation: fcFireShine 2.8s cubic-bezier(0.4,0,0.6,1) infinite; animation-delay: 0.4s;
        }
        @keyframes fcFireShine {
          0%{transform:translateX(0);opacity:0} 6%{opacity:1}
          52%{transform:translateX(480px);opacity:1} 58%{opacity:0;transform:translateX(520px)} 100%{transform:translateX(520px);opacity:0}
        }
        .fcard-plate-content { position: relative; z-index: 6; padding: 18px 20px; }
        .fcard-tier-id {
          font-size: 9px; letter-spacing: 5px; text-transform: uppercase;
          font-weight: 700; color: rgba(200,100,30,0.55);
          display: flex; align-items: center; gap: 8px; margin-bottom: 12px;
        }
        .fcard-tier-id::after {
          content: ''; flex: 1; height: 1px;
          background: linear-gradient(90deg, rgba(200,100,30,0.22) 0%, transparent 100%);
        }
        .fcard-badge-fire {
          display: inline-block; font-size: 8px; letter-spacing: 2.5px;
          text-transform: uppercase; font-weight: 700;
          padding: 2px 8px; margin-bottom: 10px;
          background: rgba(255,100,0,0.1); border: 1px solid rgba(255,100,0,0.3);
          color: #e05010; text-shadow: 0 0 8px rgba(255,100,0,0.5);
        }
        .fcard-price-from {
          font-size: 9px; letter-spacing: 3px; text-transform: uppercase;
          color: rgba(255,255,255,0.18); margin-bottom: 3px;
        }
        .fcard-price-val {
          font-size: 26px; font-weight: 700; letter-spacing: -0.5px; line-height: 1; margin-bottom: 10px;
          background: linear-gradient(180deg, #ffcc44 0%, #ff6a00 45%, #e03000 100%);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          filter: drop-shadow(0 0 8px rgba(255,120,0,0.7)) drop-shadow(0 0 20px rgba(220,60,0,0.4));
          animation: fcEmberPulse 2.5s ease-in-out infinite;
        }
        @keyframes fcEmberPulse {
          0%,100%{filter:drop-shadow(0 0 8px rgba(255,120,0,0.7)) drop-shadow(0 0 20px rgba(220,60,0,0.4))}
          50%{filter:drop-shadow(0 0 14px rgba(255,170,0,0.9)) drop-shadow(0 0 30px rgba(255,80,0,0.6))}
        }
        .fcard-tier-name {
          font-size: 16px; letter-spacing: 3px; text-transform: uppercase; font-weight: 700; margin-bottom: 6px;
          color: rgba(255,180,80,0.92);
          text-shadow: 0 0 10px rgba(255,120,0,0.5), 0 -1px 0 rgba(0,0,0,0.7);
          animation: fcNameFire 2.5s ease-in-out infinite; animation-delay: 0.3s;
        }
        @keyframes fcNameFire {
          0%,100%{text-shadow:0 0 10px rgba(255,120,0,0.5),0 -1px 0 rgba(0,0,0,0.7)}
          50%{text-shadow:0 0 18px rgba(255,170,0,0.75),0 -1px 0 rgba(0,0,0,0.7)}
        }
        .fcard-tier-desc { font-size: 13px; color: rgba(255,255,255,0.38); line-height: 1.55; }
        .fcard-cta-area {
          padding: 14px 20px;
          border-bottom: 1px solid rgba(200,80,10,0.12);
          display: flex; flex-direction: column; gap: 8px;
        }
        .fcard-hud {
          position: relative; display: flex; align-items: center; justify-content: center;
          width: 100%; padding: 14px 0;
          font-size: 18px; font-weight: 800; letter-spacing: 6px; text-transform: uppercase;
          cursor: pointer; overflow: hidden; background: transparent;
          border: 1px solid rgba(220,90,20,0.38); color: #e06020;
          transition: color 0.25s ease; text-decoration: none;
        }
        .fcard-hb { position: absolute; width: 7px; height: 7px; border-color: rgba(220,100,20,0.55); border-style: solid; transition: all 0.28s ease; }
        .fcard-hbtl{top:0;left:0;border-width:1px 0 0 1px} .fcard-hbtr{top:0;right:0;border-width:1px 1px 0 0}
        .fcard-hbbl{bottom:0;left:0;border-width:0 0 1px 1px} .fcard-hbbr{bottom:0;right:0;border-width:0 1px 1px 0}
        .fcard-hcenter { display: flex; align-items: center; justify-content: center; height: 22px; overflow: hidden; position: relative; }
        .fcard-htext,.fcard-hicon { display: block; transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.4,0,0.2,1); }
        .fcard-hicon { position: absolute; opacity: 0; transform: translate(14px, 14px); color: #e06020; }
        .fcard-hscan { position: absolute; top: -100%; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(255,120,0,0.7), transparent); transition: top 0.4s ease; z-index: 2; }
        .fcard-hud:hover .fcard-hb { width: 100%; height: 100%; background: #d05810; border-color: #d05810; }
        .fcard-hud:hover { color: #fff8f0; }
        .fcard-hud:hover .fcard-hcenter { position: relative; z-index: 3; }
        .fcard-hud:hover .fcard-htext { opacity: 0; transform: translate(-14px, -14px); }
        .fcard-hud:hover .fcard-hicon { opacity: 1; transform: translate(0,0); color: #fff8f0; }
        .fcard-hud:hover .fcard-hscan { top: 100%; }
        .fcard-cta-note { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(255,255,255,0.22); text-align: center; }
        .fcard-feat-zone {
          padding: 0 0 8px; flex: 1; overflow-y: auto; max-height: 260px;
        }
        .fcard-feat-zone::-webkit-scrollbar { width: 3px; }
        .fcard-feat-zone::-webkit-scrollbar-track { background: transparent; }
        .fcard-feat-zone::-webkit-scrollbar-thumb { background: rgba(255,100,0,0.25); border-radius: 0; }
        .fcard-list-label {
          padding: 12px 20px 8px; font-size: 8px; letter-spacing: 4px;
          text-transform: uppercase; color: rgba(255,255,255,0.18);
          display: flex; align-items: center; gap: 10px;
        }
        .fcard-list-label::after { content: ''; flex: 1; height: 1px; background: rgba(255,80,0,0.1); }
        .fcard-inherit-row {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 20px; margin-bottom: 2px;
          background: rgba(220,80,0,0.05);
          border-top: 1px solid rgba(220,80,0,0.12);
          border-bottom: 1px solid rgba(220,80,0,0.12);
          font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase;
          color: rgba(220,110,20,0.6);
        }
        .fcard-feat-items { padding: 0 20px 12px; list-style: none; display: flex; flex-direction: column; }
        .fcard-feat-items li {
          display: flex; align-items: flex-start; gap: 10px;
          padding: 7px 0; border-bottom: 1px solid rgba(255,60,0,0.06);
          font-size: 13px; line-height: 1.45; color: rgba(255,255,255,0.72);
        }
        .fcard-feat-items li:last-child { border-bottom: none; }
        .fcard-rank-tag {
          position: absolute; top: 10px; right: 10px; z-index: 4;
          font-size: 9px; letter-spacing: 3px; text-transform: uppercase; font-weight: 800;
          color: #ffd06a; white-space: nowrap; padding: 5px 14px;
          border: 1px solid rgba(255,170,40,0.62);
          background: linear-gradient(180deg, rgba(90,36,4,0.98), rgba(26,9,1,0.98));
          box-shadow: 0 0 14px rgba(255,120,0,0.38), inset 0 1px 0 rgba(255,220,120,0.28);
          text-shadow: 0 0 8px rgba(255,180,60,0.75);
        }
      `}),e.jsxs("div",{className:"fcard",children:[e.jsx("div",{className:"fcard-fire-laser"}),e.jsx("div",{className:"fcard-inner-cover"}),e.jsxs("div",{className:"fcard-head",children:[e.jsx("div",{className:"fcard-chain-hole"}),e.jsxs("div",{className:"fcard-plate",children:[e.jsx("div",{className:"fcard-plate-shine"}),e.jsx("div",{className:"fcard-notch-fill"}),e.jsx("div",{className:"fcard-notch-border"}),e.jsxs("div",{className:"fcard-plate-content",children:[e.jsxs("div",{className:"fcard-tier-id",children:[c("ui.tier")," 0",t+1]}),e.jsx("div",{className:"fcard-badge-fire",children:"⬡ Full Platform"}),e.jsx("div",{className:"fcard-price-from",children:c("ui.startingAt")}),e.jsx("div",{className:"fcard-price-val",children:a.priceRange}),e.jsx("div",{className:"fcard-tier-name",children:a.name}),e.jsx("p",{className:"fcard-tier-desc",children:a.desc})]})]})]}),e.jsxs("div",{className:"fcard-cta-area",children:[e.jsxs("a",{href:r?`/contact?service=${encodeURIComponent(r)}`:"/contact",className:"fcard-hud",onClick:l=>{l.preventDefault(),B(r)},children:[e.jsx("span",{className:"fcard-hb fcard-hbtl"}),e.jsx("span",{className:"fcard-hb fcard-hbtr"}),e.jsx("span",{className:"fcard-hb fcard-hbbl"}),e.jsx("span",{className:"fcard-hb fcard-hbbr"}),e.jsxs("span",{className:"fcard-hcenter",children:[e.jsx("span",{className:"fcard-htext",children:c("ui.buy")}),e.jsx("svg",{viewBox:"0 0 24 24",width:"18",height:"18",className:"fcard-hicon",children:e.jsx("path",{fill:"currentColor",d:"M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8Zm0-14a6 6 0 1 0 6 6 6 6 0 0 0-6-6Zm0 10a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm0-6a2 2 0 1 0 2 2 2 2 0 0 0-2-2Z"})})]}),e.jsx("span",{className:"fcard-hscan"})]}),e.jsx("div",{className:"fcard-cta-note",children:"Custom scope — let's talk"})]}),e.jsxs("div",{className:"fcard-feat-zone",children:[a.inheritLabel&&e.jsxs("div",{className:"fcard-inherit-row",children:[e.jsx("svg",{width:"10",height:"10",viewBox:"0 0 10 10",fill:"none",children:e.jsx("path",{d:"M1 5h8M6 2l3 3-3 3",stroke:"rgba(220,100,20,0.6)",strokeWidth:"1.2",strokeLinecap:"round",strokeLinejoin:"round"})}),a.inheritLabel]}),e.jsx("div",{className:"fcard-list-label",children:"Also includes"}),e.jsx("ul",{className:"fcard-feat-items",children:a.features.map((l,s)=>e.jsxs("li",{children:[e.jsx(S,{}),l]},s))})]})]}),e.jsx("div",{className:"fcard-rank-tag",children:"Premium"})]})}function W({tiers:a,serviceId:r,t}){if(a.length>=3){const l=[...a,...a];return e.jsx("div",{className:"svcTierCarouselWrap",children:e.jsx("div",{className:"svcTierTrack",children:l.map((s,o)=>{const d=o%a.length,p=u[d]||u[0];return s.phoenix?e.jsx(D,{tier:s,serviceId:r,t,tierIndex:d},`${s.name}-${o}`):e.jsx(C,{tier:s,serviceId:r,t,tierIndex:d,capPct:p.pct,capDots:p.dots,capDotsFilled:p.filled},`${s.name}-${o}`)})})})}return e.jsx("div",{className:"svcTierGrid",children:a.map((l,s)=>{const o=u[s]||u[0];return e.jsx(C,{tier:l,serviceId:r,t,tierIndex:s,capPct:o.pct,capDots:o.dots,capDotsFilled:o.filled},l.name)})})}function V(){const[a,r]=x.useState(null),[t,c]=x.useState(!1),l=x.useRef(null),s=z(),o={web:{title:s("svc.web.title"),tagline:s("svc.web.tagline")},video:{title:s("svc.video.title"),tagline:s("svc.video.tagline")},stream:{title:s("svc.stream.title"),tagline:s("svc.stream.tagline")},tech:{title:s("svc.tech.title"),tagline:s("svc.tech.tagline")}},d=g.find(i=>i.id===a),p=i=>{window.history.replaceState({},"",`/?svc=${encodeURIComponent(i)}`),c(!0),setTimeout(()=>{r(i),c(!1),requestAnimationFrame(()=>requestAnimationFrame(()=>{const n=l.current,h=document.querySelector(".navbar"),m=h?h.offsetHeight:0;if(document.documentElement.style.setProperty("--nav-h",`${m}px`),!n)return;const f=(n.querySelector(".svcTierCarouselWrap")||n.querySelector(".svcTierGrid")||n).getBoundingClientRect(),N=f.top+window.scrollY,j=f.height,y=window.innerHeight-m,L=N+j/2-m-y/2,k=Math.max(0,L);window.scrollTo({top:k,behavior:"smooth"}),setTimeout(()=>{document.body.style.overflow="hidden",document.body.style.position="fixed",document.body.style.top=`-${k}px`,document.body.style.width="100%"},650)}))},180)},v=()=>{window.history.replaceState({},"","/");const i=parseInt(document.body.style.top||"0")*-1;document.body.style.overflow="",document.body.style.position="",document.body.style.top="",document.body.style.width="",window.scrollTo({top:i,behavior:"instant"}),c(!0),setTimeout(()=>{r(null),c(!1),setTimeout(()=>{const n=document.querySelector(".svcCarousel");if(!n)return;const h=document.querySelector(".navbar"),m=h?h.offsetHeight:0,b=n.getBoundingClientRect(),w=b.top+window.scrollY,f=b.height,j=window.innerHeight-m,y=w+f/2-m-j/2;window.scrollTo({top:Math.max(0,y),behavior:"smooth"})},50)},180)};return x.useEffect(()=>{const n=new URLSearchParams(window.location.search).get("svc");n&&!a&&g.some(h=>h.id===n)&&p(n)},[]),e.jsx("section",{className:"section servicesSection",id:"services","aria-label":"Services",children:e.jsxs("div",{className:"sectionInner",children:[e.jsxs("div",{className:"svcHeader",children:[e.jsx("div",{className:"sectionKicker",children:s("svc.kicker")}),e.jsx("h2",{className:"sectionTitle",children:a?e.jsxs("span",{className:"svcTitleActive",children:[e.jsx("span",{className:"svcTitleIcon",children:d?.icon}),o[a]?.title||d?.title]}):s("svc.title")})]}),e.jsxs("div",{className:`svcBody ${t?"svcFadeOut":"svcFadeIn"}`,children:[!a&&e.jsx("div",{className:"svcCarousel",children:e.jsx("div",{className:"svcTrack",children:[...g,...g].map((i,n)=>e.jsxs("button",{onClick:()=>p(i.id),className:"svcCard",children:[e.jsx("div",{className:"svcCardInner","aria-hidden":"true"}),e.jsxs("div",{className:"svcCardHead",children:[e.jsx("div",{className:"svcCardChainHole","aria-hidden":"true"}),e.jsxs("div",{className:"svcCardPlate",children:[e.jsx("div",{className:"svcCardScanLines","aria-hidden":"true"}),e.jsx("div",{className:"svcCardShine","aria-hidden":"true"}),e.jsx("div",{className:"svcCardNotchFill","aria-hidden":"true"}),e.jsx("div",{className:"svcCardNotchBorder","aria-hidden":"true"}),e.jsxs("div",{className:"svcCardPlateContent",children:[e.jsxs("div",{className:"svcCardID",children:["SVC — 0",n%g.length+1]}),e.jsx("h3",{className:"svcCardTitle",children:o[i.id]?.title||i.title}),e.jsx("p",{className:"svcCardTag",children:o[i.id]?.tagline||i.tagline})]})]})]}),e.jsx(A,{image:i.image}),e.jsxs("div",{className:"svcCardPrompt",children:[s("svc.tap")," ",e.jsx(H,{size:14})]}),e.jsxs("div",{className:"svcCardTierBar","aria-hidden":"true",children:[e.jsx("span",{className:"svcCardTierCount",children:i.tiers.length}),e.jsx("span",{className:"svcCardTierLabel",children:i.tiers.length===1?"TIER":"TIERS"})]}),e.jsx("div",{className:"svcCardGlow"})]},`${i.id}-${n}`))})}),a&&d&&e.jsxs("div",{className:"svcTierView",ref:l,children:[e.jsx("button",{className:d.tiers.length<=2?"svcBackBtn svcBackBtnInline":"svcBackBtn",onClick:v,type:"button","aria-label":"Back to services",children:s("svc.back")}),e.jsx(W,{tiers:d.tiers,serviceId:a,t:s})]})]}),e.jsxs("div",{className:"pay-section",children:[e.jsx("div",{className:"pay-section-grain"}),e.jsx("div",{className:"blob blob-mc"}),e.jsx("div",{className:"blob blob-nc"}),e.jsx("div",{className:"blob blob-gold"}),e.jsx("div",{className:"pay-section-label",children:s("pay.sendLabel")}),e.jsxs("div",{className:"pay-wrap",children:[e.jsxs("div",{className:"pay-card mc",children:[e.jsx("div",{className:"orb"}),e.jsx("div",{className:"pay-wm",children:"MON"}),e.jsxs("div",{className:"pay-top",children:[e.jsx("span",{className:"pay-badge",children:"MonCash"}),e.jsx("div",{className:"pay-dot-line"})]}),e.jsx("div",{className:"pay-num",children:"4605 6792"}),e.jsx("div",{className:"pay-sub",children:s("pay.note")})]}),e.jsxs("div",{className:"pay-card nc",children:[e.jsx("div",{className:"orb"}),e.jsx("div",{className:"pay-wm",children:"NAT"}),e.jsxs("div",{className:"pay-top",children:[e.jsx("span",{className:"pay-badge",children:"NatCash"}),e.jsx("div",{className:"pay-dot-line"})]}),e.jsx("div",{className:"pay-num",children:"3544 6969"}),e.jsx("div",{className:"pay-sub",children:s("pay.note")})]})]})]}),e.jsxs("div",{className:"howpay",children:[e.jsx("div",{className:"howpay-title",children:s("pay.procedure.title")}),e.jsxs("div",{className:"howpay-steps",children:[e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"01"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsxs("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("rect",{x:"2",y:"5",width:"20",height:"14",rx:"2"}),e.jsx("line",{x1:"2",y1:"10",x2:"22",y2:"10"})]})}),e.jsx("div",{className:"howpay-k",children:s("pay.phase1.title")}),e.jsx("div",{className:"howpay-v",children:s("pay.phase1.body")})]}),e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"02"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsx("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"})})}),e.jsx("div",{className:"howpay-k",children:s("pay.phase2.title")}),e.jsx("div",{className:"howpay-v",children:s("pay.phase2.body").split("+509 46056792").map((i,n,h)=>n<h.length-1?e.jsxs(T.Fragment,{children:[i,e.jsx("strong",{children:"+509 46056792"})]},n):e.jsx(T.Fragment,{children:i},n))})]}),e.jsxs("div",{className:"howpay-step",children:[e.jsxs("div",{className:"howpay-badge",children:[e.jsx("span",{className:"howpay-phase",children:"PHASE"}),e.jsx("span",{className:"howpay-n",children:"03"})]}),e.jsx("div",{className:"howpay-icon-wrap",children:e.jsx("svg",{width:"20",height:"20",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:e.jsx("path",{d:"M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3"})})}),e.jsx("div",{className:"howpay-k",children:s("pay.phase3.title")}),e.jsx("div",{className:"howpay-v",children:s("pay.phase3.body")})]})]})]})]})})}export{V as default};
