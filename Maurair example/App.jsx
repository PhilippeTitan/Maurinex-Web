import { useState, useEffect, useRef } from "react";
import * as THREE from 'three';
import "./styles/cinematic.css";
/* ─── DESIGN TOKENS ─────────────────────────────────────── */
const T = {
  bg: "#07080a", bg2: "#090b0f", card: "#0c0f14",
  gold: "#c9952a", gold2: "#f0c050", gold3: "#6a4a10",
  blue: "#4ab0e8", blue2: "#1a5070",
  t1: "#e8eaf0", t2: "#7a8090", t3: "#363a44", t4: "#1e2128",
  red: "#d03030",
};
/* ─── DATA ──────────────────────────────────────────────── */
const FEATURES = [
  { n:"01", name:"Scheduling Engine", tag:"Deterministic · Crash-Safe", desc:"1-second tick scheduler with minute precision. Handles midnight-span shows, back-to-back slots, and manual overrides without breaking the automation chain." },
  { n:"02", name:"Live Peak Meters", tag:"FFmpeg astats · 50ms refresh", desc:"High-precision L/R VU meters driven by FFmpeg's astats filter. Real-time RMS and peak hold with per-channel color zones — green, yellow, orange, red." },
  { n:"03", name:"Smart Inbox Organizer", tag:"Auto-Route · Zero Loss", desc:"Background processor auto-routes recordings by schedule ID, show keywords, or sends unknowns to A VERIFIER. Inbox Recovery logic ensures zero file loss after crashes." },
  { n:"04", name:"Icecast Stream Engine", tag:"Icecast · Auto-Reconnect", desc:"Push live audio to any Icecast mount with auto-reconnect on drop. Stream independently or simultaneously alongside local recording — no extra configuration." },
  { n:"05", name:"Wide Mode & MiniScreen", tag:"Always-On-Top · Live Switch", desc:"Switch between a full command dashboard and a minimal always-on-top HUD docked to either screen edge — without interrupting the recording engine." },
  { n:"06", name:"Portable Station Profiles", tag:".olzip · Export · Import", desc:"Export your entire station config — schedules, folder rules, show names, device settings — into a single .olzip file. Migrate or restore in seconds." },
];
const HERO_TAGS = ["Windows 10/11","FFmpeg Engine","Icecast Streaming","24/7 Automation"];
const PIPELINE = [
  { n:"01", t:"Schedule", d:"The scheduler ticks every second, comparing current time against your show slots. When a match is found, recording starts automatically.", code:"scheduleMatchesNow() — minute precision, midnight-span aware" },
  { n:"02", t:"Capture", d:"FFmpeg spawns on your configured DirectShow audio device. Stereo MP3 at 192kbps with a live meter feed parsed from stderr in real time.", code:"ffmpeg -f dshow -af astats -b:a 192k output.mp3" },
  { n:"03", t:"Rename", d:"On stop, the raw file is canonically renamed in place. Clean, sortable, permanent — before any organizing logic touches it.", code:"ShowName__YYYY-MM-DD__HH-MM.mp3" },
  { n:"04", t:"Route", d:"The organizer resolves the destination folder by schedule ID, keyword rules, or routes to A VERIFIER as a safe fallback. Nothing is ever dropped.", code:"scheduleId → keyword match → A VERIFIER fallback" },
  { n:"05", t:"Archive", d:"Safe copy-then-unlink move with retries. A sidecar JSON is written for idempotency. Extra targets are copied in parallel to all configured destinations.", code:"FolderLock · sidecar .overlord JSON · multi-target copy" },
];
const SPECS = [
  {k:"Runtime",    v:"Electron",           c:"g"}, {k:"Engine",     v:"Node.js",           c:"g"},
  {k:"Frontend",   v:"React 18",           c:"b"}, {k:"Audio",      v:"FFmpeg (bundled)",   c:"g"},
  {k:"Capture API",v:"DirectShow",         c:""}, {k:"Encoding",   v:"MP3 · 192kbps",     c:""},
  {k:"Platform",   v:"Windows 10/11",      c:""}, {k:"Installer",  v:"NSIS Setup",        c:""},
  {k:"Security",   v:"Context Isolated",   c:"b"}, {k:"Scheduler",  v:"1s tick · ∞ slots", c:"g"},
  {k:"Profiles",   v:".olzip format",      c:"g"}, {k:"Streaming",  v:"Icecast · Auto-reconnect", c:"b"},
];
const CHANGELOG = [
  { v:"1.0.6", date:"Apr 2026", items:[
    {tag:"fix",  t:"Fixed edge case where midnight-span recordings would miss the boundary restart by 1 second under heavy CPU load"},
    {tag:"feat", t:"Added MiniScreen dock-left / dock-right persistence across sessions"},
    {tag:"imp",  t:"Improved A VERIFIER recovery scan speed — now processes 3× faster on large file sets"},
  ]},
  { v:"1.0.5", date:"Mar 2026", items:[
    {tag:"feat", t:"Icecast auto-reconnect timer now backs off exponentially (1s → 2s → 4s → max 30s)"},
    {tag:"fix",  t:"Resolved meter L/R swap issue on WASAPI loopback devices"},
    {tag:"imp",  t:"Live Timeline Panel now highlights the active schedule slot in real time"},
  ]},
  { v:"1.0.4", date:"Feb 2026", items:[
    {tag:"feat", t:"Station Profiles (.olzip) — full export and import of schedules, folder rules, show names, stream endpoints"},
    {tag:"feat", t:"Bundled local Icecast server — launch/stop from MaurAIR directly, no manual install"},
    {tag:"fix",  t:"Fixed .mp3.tmp stranded file recovery on cold restart"},
  ]},
];
const DOCS_SECTIONS = [
  { id:"quickstart", label:"Quick Start", title:"First Recording in 5 Minutes",
    content: <div>
      <p>MaurAIR installs as a standard Windows application. Run the NSIS setup, launch, and your station is ready in minutes.</p>
      <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:16}}>
        {[
          {n:"01",t:"Run the installer",d:"Double-click the NSIS .exe and follow the setup wizard. MaurAIR installs to Program Files and creates a user data folder at %APPDATA%\\MaurAIR\\Data."},
          {n:"02",t:"Select your audio device",d:"On first launch, go to Settings → Audio. Pick your broadcast soundcard or mixer from the DirectShow device list."},
          {n:"03",t:"Create a schedule slot",d:"Open the Schedule tab. Click Add Slot. Set the show name, start time, end time, and output folder. Save."},
          {n:"04",t:"Let it run",d:"MaurAIR will automatically start and stop recordings at the scheduled times. Files are renamed and moved to your configured destination."},
          {n:"05",t:"Check A VERIFIER",d:"Any recording that couldn't be automatically filed lands in A VERIFIER. Review and move files from there to your library."},
        ].map(s => <div key={s.n} className="docs-step"><div className="docs-step-n">{s.n}</div><div><div className="docs-step-t">{s.t}</div><div className="docs-step-d">{s.d}</div></div></div>)}
      </div>
    </div>
  },
  { id:"scheduler", label:"Scheduler", title:"Setting Up Schedules",
    content: <div>
      <p>The scheduler ticks every second and compares the current time against your configured show slots. Scheduling is deterministic — no missed triggers, no ghost recordings.</p>
      <p>Each slot has: <code>Show Name</code>, <code>Start Time</code>, <code>End Time</code>, <code>Days of Week</code>, and an optional <code>Destination Folder</code>. Slots can span midnight — a show starting at 23:30 and ending at 01:00 is natively supported.</p>
      <p>When two slots overlap, MaurAIR detects the conflict and warns you before saving. Manual recordings yield to scheduled slots automatically.</p>
    </div>
  },
  { id:"organizer", label:"Organizer", title:"A VERIFIER & File Routing",
    content: <div>
      <p>The Organizer is one of MaurAIR's core differentiators. Every recording is a <em>catalogued artifact</em>, not just a file drop.</p>
      <p>When a recording finishes, the Organizer tries to route it automatically using: the schedule's configured destination, keyword rules in <code>Show Names.json</code>, and as a fallback — the <code>A VERIFIER</code> staging folder.</p>
      <p><strong style={{color:T.t1}}>A VERIFIER</strong> is not a failure state. It's a deliberate "capture now, decide later" zone. Files there are protected from auto-deletion and processed with explicit user intent. Nothing is ever lost.</p>
    </div>
  },
  { id:"streaming", label:"Streaming", title:"Icecast Streaming Setup",
    content: <div>
      <p>MaurAIR can push a live audio stream to any Icecast server simultaneously with local recording. No second FFmpeg instance — it uses a tee output internally.</p>
      <p>Configure your stream under <code>Settings → Streaming</code>: enter your Icecast host, port, mount point, and source password. MaurAIR builds the endpoint automatically.</p>
      <p>If the stream drops, MaurAIR will auto-reconnect using an exponential backoff timer (1s → 2s → 4s → max 30s). Your recording continues unaffected.</p>
      <p>MaurAIR also bundles a local Icecast server you can start directly from the app — useful for internal studio monitoring.</p>
    </div>
  },
  { id:"profiles", label:"Station Profiles", title:"Portable .olzip Profiles",
    content: <div>
      <p>A Station Profile is a single <code>.olzip</code> file containing your entire MaurAIR configuration: schedules, folder routing rules, show name keyword maps, audio device config, and stream endpoints.</p>
      <p>Export from <code>Settings → Profiles → Export</code>. Import on any Windows machine running MaurAIR. Migration or disaster recovery takes seconds.</p>
    </div>
  },
];
const SUPPORT_ISSUES = [
  {t:"Recording didn't start at scheduled time", d:"Check that your audio device is still connected and selected in Settings → Audio. If the device was unplugged and re-plugged, MaurAIR may need a restart to re-detect it."},
  {t:"Files are stuck in A VERIFIER", d:"A VERIFIER holds files that couldn't be auto-routed. Open the Organizer tab, select the files, and manually assign them to a show folder. Check your keyword rules in Show Names.json."},
  {t:"Icecast stream keeps disconnecting", d:"Verify your Icecast server is running and accepting connections. Check host/port/password in Settings → Streaming. MaurAIR auto-reconnects — check the stream status indicator in the UI."},
  {t:"Meters showing no signal", d:"Go to Settings → Audio and verify your device has microphone permission in Windows. If using WASAPI loopback, ensure the device is set as the Windows default playback device."},
  {t:"How do I find my log files?", d:"Logs are at %APPDATA%\\MaurAIR\\Data. Open File Explorer and paste that path in the address bar. Include these files when contacting support."},
];
/* ─── GOOGLE ICON ────────────────────────────────────────── */
function GoogleIcon() {
  return (
    <svg className="google-icon" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}
/* ─── AUTH MODAL ─────────────────────────────────────────── */
function AuthModal({ open, onClose, onAuthed, googleClientId }) {
  const [step, setStep] = useState("idle"); // idle | signing | done
  const [error, setError] = useState("");
  const gsiHostRef = useRef(null);
  const onAuthedRef = useRef(onAuthed);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onAuthedRef.current = onAuthed;
    onCloseRef.current = onClose;
  }, [onAuthed, onClose]);
  useEffect(() => {
    if (!open) { 
      setTimeout(() => { setStep("idle"); setError(""); }, 300); 
    }
  }, [open]);
  useEffect(() => {
    let cancelled = false;
    async function waitForGsi(maxMs = 6000) {
      const start = Date.now();
      while (Date.now() - start < maxMs) {
        if (window.google && window.google.accounts && window.google.accounts.id) return;
        await new Promise((r) => setTimeout(r, 120));
      }
      throw new Error("gsi_not_ready");
    }
    async function initGoogleButton() {
      if (!open) return;
      if (!googleClientId) {
        setError("Google Auth not configured");
        return;
      }
      try {
        await waitForGsi();
        if (cancelled) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: async (response) => {
            setStep("signing");
            setError("");
            try {
              const res = await fetch("/.netlify/functions/auth_google", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential: response.credential }),
              });
              const data = await res.json().catch(() => ({}));
              if (data.success) {
                setStep("done");
                setTimeout(() => {
                  onAuthedRef.current?.(data.user);
                  onCloseRef.current?.();
                }, 900);
              } else {
                setError(data.message || "Sign in failed");
                setStep("idle");
              }
            } catch (err) {
              setError("Connection failed");
              setStep("idle");
            }
          },
        });
        if (gsiHostRef.current) {
          gsiHostRef.current.innerHTML = "";
          window.google.accounts.id.renderButton(gsiHostRef.current, {
            theme: "outline",
            size: "large",
            width: 420,
            shape: "rectangular",
            text: "continue_with",
            logo_alignment: "left",
          });
        }
      } catch {
        setError("Google sign-in is unavailable");
      }
    }
    initGoogleButton();
    return () => {
      cancelled = true;
    };
  }, [open, googleClientId]);
  const handleGoogleKeyDown = (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const btn = gsiHostRef.current?.querySelector("div[role='button']");
    if (!btn) return;
    e.preventDefault();
    btn.click();
  };
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="modal-logo-row">
          <img src="/maurair-icon.webp" alt="MaurAIR" style={{width:26,height:26,objectFit:"contain"}}/>
          <span style={{fontFamily:"'Bebas Neue'",fontSize:20,letterSpacing:".18em",background:"linear-gradient(90deg,#f0c050,#4ab0e8)",WebkitBackgroundClip:"text",backgroundClip:"text",WebkitTextFillColor:"transparent"}}>MaurAIR</span>
        </div>
        <div className="modal-title">Sign in to continue</div>
        <div className="modal-sub">Continue with Google to unlock downloads and redeem license codes. First time automatically creates your account.</div>
        
        {error && <div style={{color:T.red,fontSize:13,marginBottom:16,textAlign:"center"}}>{error}</div>}
        {step === "idle" && (
          <button className="google-btn" onKeyDown={handleGoogleKeyDown} type="button">
            <GoogleIcon />
            Continue with Google
            <div className="gsi-overlay" ref={gsiHostRef} aria-hidden="true" />
          </button>
        )}
        {step === "signing" && (
          <div className="google-signing">
            <div className="spinner" />
            Signing in with Google…
          </div>
        )}
        {step === "done" && (
          <div className="google-signing" style={{borderColor:"rgba(29,158,117,0.4)",background:"rgba(29,158,117,0.06)"}}>
            <span style={{color:"#1d9e75",fontSize:18}}>✓</span>
            Signed in — connecting…
          </div>
        )}
        <div className="dl-footer-note">We store your email so you can redeem a license code and recover access. No passwords stored.</div>
      </div>
    </div>
  );
}
/* ─── TOAST ──────────────────────────────────────────────── */
function Toast({ msg, color, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3200); return () => clearTimeout(t); }, []);
  return <div className="toast"><div className={`toast-dot ${color||""}`}/>{msg}</div>;
}
/* ─── NAV ────────────────────────────────────────────────── */
function Nav({ page, setPage, user, onSignIn, onSignOut }) {
  const links = ["home","features","pricing","changelog","docs","support"];
  const [menuOpen, setMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  useEffect(() => {
    if (!menuOpen) return;
    const onDocMouseDown = (e) => {
      const root = userMenuRef.current;
      if (!root) return;
      if (!root.contains(e.target)) setMenuOpen(false);
    };
    const onDocKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onDocKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onDocKeyDown);
    };
  }, [menuOpen]);
  const toggleMenu = () => {
    if (!user) {
      onSignIn();
      return;
    }
    setMenuOpen((v) => !v);
  };
  const handleSignOut = async () => {
    setMenuOpen(false);
    await onSignOut();
  };
  return (
    <nav className="nav">
      <div className="nav-brand" onClick={() => setPage("home")} style={{cursor:"pointer"}}>
        <div className="nav-logo">
          <img src="/maurair-icon.webp" alt="MaurAIR" style={{width:"26px",height:"26px",objectFit:"contain"}}/>
        </div>
        <span className="nav-name">MaurAIR</span>
      </div>
      <ul className="nav-links">
        {links.map(l => (
          <li key={l}>
            <button className={`nav-link ${page===l?"active":""}`} onClick={() => setPage(l)}>
              {l.charAt(0).toUpperCase()+l.slice(1)}
            </button>
          </li>
        ))}
      </ul>
      <div className="nav-right">
        {user ? (
          <div className="nav-user" ref={userMenuRef}>
            <button className="nav-avatar" onClick={toggleMenu} title={user.email || "Account"} type="button">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
              ) : (
                <span>{String(user.email || "U").trim().slice(0, 1).toUpperCase()}</span>
              )}
            </button>
            {menuOpen && (
              <div className="nav-menu" role="menu" aria-label="Account menu">
                <div className="nav-menu-email">{user.email}</div>
                <button className="nav-menu-item" onClick={handleSignOut} type="button">Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <button className="nav-signin-btn" onClick={onSignIn}>Sign in</button>
        )}
        {user && (
          <button className="nav-gear" onClick={() => setPage("settings")} title="Settings" type="button" aria-label="Settings">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
              <path d="M19.4 15a7.9 7.9 0 0 0 .1-1 7.9 7.9 0 0 0-.1-1l2-1.5-2-3.5-2.4 1a8 8 0 0 0-1.7-1l-.4-2.6H9.1L8.7 7a8 8 0 0 0-1.7 1l-2.4-1-2 3.5 2 1.5a7.9 7.9 0 0 0-.1 1 7.9 7.9 0 0 0 .1 1l-2 1.5 2 3.5 2.4-1a8 8 0 0 0 1.7 1l.4 2.6h5.8l.4-2.6a8 8 0 0 0 1.7-1l2.4 1 2-3.5-2-1.5Z" />
            </svg>
          </button>
        )}
        <button className="nav-dl-btn" onClick={() => (user ? setPage("download") : onSignIn())}>
          {user ? "Download" : "Sign in to Download"}
        </button>
      </div>
    </nav>
  );
}
/* ─── FOOTER ─────────────────────────────────────────────── */
function Footer({ setPage }) {
  return (
    <footer className="footer">
      <div className="ft-brand">
        <img src="/maurair-icon.webp" alt="MaurAIR" style={{width:"26px",height:"26px",objectFit:"contain"}}/>
        MaurAIR
      </div>
      <span className="ft-copy">© 2026 Maurinex · PhilippeTitan · All rights reserved</span>
      <ul className="ft-links">
        {["docs","changelog","support"].map(l => (
          <li key={l}><a onClick={() => setPage(l)}>{l.charAt(0).toUpperCase()+l.slice(1)}</a></li>
        ))}
      </ul>
    </footer>
  );
}
/* ─── HERO STARFIELD — Midas Void v1.6 ─────────────────── */
function Starfield({ className = "hero-canvas", particleCount = 60000 }) {
  const mountRef = useRef(null);
  useEffect(() => {
    let scene, camera, renderer, stars, starGeo;
    function createStarTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 32;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.1, 'rgba(255, 240, 150, 1)');
      gradient.addColorStop(0.3, 'rgba(255, 215, 0, 0.6)');
      gradient.addColorStop(0.6, 'rgba(184, 134, 11, 0.1)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 32, 32);
      return new THREE.CanvasTexture(canvas);
    }
    function init() {
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 1, 1500);
      camera.position.set(0, 0, 100);
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setClearColor(0x000000, 0); // Transparent background
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      
      const mount = mountRef.current;
      if (mount) {
        mount.appendChild(renderer.domElement);
      }
      starGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);
      const goldColors = [
        new THREE.Color(0xffd700),
        new THREE.Color(0xffcc33),
        new THREE.Color(0xffe135),
        new THREE.Color(0xfafad2)
      ];
      const redColors = [
        new THREE.Color(0xff0000),
        new THREE.Color(0xdc143c),
        new THREE.Color(0x8b0000)
      ];
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 1500;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 1500;
        positions[i * 3 + 2] = Math.random() * 2500 - 2400;
        
        let clr = Math.random() > 0.95 
          ? redColors[Math.floor(Math.random() * redColors.length)]
          : goldColors[Math.floor(Math.random() * goldColors.length)];
        
        colors[i * 3] = clr.r;
        colors[i * 3 + 1] = clr.g;
        colors[i * 3 + 2] = clr.b;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      
      const starMaterial = new THREE.PointsMaterial({
        size: 2.2,
        map: createStarTexture(),
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      stars = new THREE.Points(starGeo, starMaterial);
      scene.add(stars);
      const handleResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', handleResize);
      let time = 0;
      let frameId;
      function animate() {
        time += 0.005;
        camera.position.x = Math.sin(time * 0.8) * 80;
        camera.position.y = Math.cos(time * 0.6) * 60;
        camera.rotation.z = Math.sin(time * 0.4) * 0.5; 
        camera.rotation.x = Math.sin(time * 0.7) * 0.25;
        camera.rotation.y = Math.cos(time * 0.5) * 0.3;
        const pos = starGeo.attributes.position.array;
        for (let i = 0; i < particleCount; i++) {
          pos[i * 3 + 2] += 2.0; 
          if (pos[i * 3 + 2] > 200) {
            pos[i * 3 + 2] = -2300;
            pos[i * 3] = (Math.random() - 0.5) * 1500;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 1500;
          }
        }
        starGeo.attributes.position.needsUpdate = true;
        stars.rotation.z += 0.0003;
        renderer.render(scene, camera);
        frameId = requestAnimationFrame(animate);
      }
      animate();
      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(frameId);
        if (mountRef.current) {
          if (mountRef.current.contains(renderer.domElement)) {
            mountRef.current.removeChild(renderer.domElement);
          }
        }
      };
    }
    const cleanup = init();
    return cleanup;
  }, []);
  return <div ref={mountRef} className={className} />;
}
function SiteBackground() {
  return (
    <div className="site-bg" aria-hidden="true">
      <Starfield className="site-canvas" particleCount={45000} />
      <div className="site-nebula" />
    </div>
  );
}
const CAROUSEL_IMAGES = [
  { src: '/assets/carousel/1.png', alt: 'MaurAIR in a radio broadcast studio' },
  { src: '/assets/carousel/2.png', alt: 'MaurAIR dual-screen streamer setup' },
  { src: '/assets/carousel/4.png', alt: 'MaurAIR on desktop monitor' },
];
const HeroCarousel = () => {
  const [index, setIndex] = useState(0);
  const timerRef = useRef(null);
  const touchStartX = useRef(null);
  const startAuto = () => {
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => setIndex(p => (p + 1) % CAROUSEL_IMAGES.length), 3500);
  };
  useEffect(() => { startAuto(); return () => clearInterval(timerRef.current); }, []);
  const goTo = (idx) => {
    setIndex((idx + CAROUSEL_IMAGES.length) % CAROUSEL_IMAGES.length);
    startAuto();
  };
  return (
    <div
      className="hero-carousel"
      onTouchStart={e => { touchStartX.current = e.touches[0].clientX; }}
      onTouchEnd={e => {
        const diff = touchStartX.current - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) goTo(index + (diff > 0 ? 1 : -1));
      }}
    >
      {CAROUSEL_IMAGES.map((img, i) => (
        <img key={img.src} src={img.src} alt={img.alt} className={`hc-slide${i === index ? ' active' : ''}`} draggable={false} />
      ))}
      <button className="hc-arrow hc-prev" onClick={() => goTo(index - 1)} aria-label="Previous">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <button className="hc-arrow hc-next" onClick={() => goTo(index + 1)} aria-label="Next">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
      <div className="hc-dots">
        {CAROUSEL_IMAGES.map((_, i) => (
          <button key={i} className={`hc-dot${i === index ? ' active' : ''}`} onClick={() => goTo(i)} aria-label={`Slide ${i + 1}`} />
        ))}
      </div>
    </div>
  );
};
/* ─── PAGES ──────────────────────────────────────────────── */
function HomePage({ setPage, onSignIn, user }) {
  return (
    <div>
      <div className="hero">
        <div className="hero-ray" />
        <div className="hero-inner">
          <div className="hero-left">
            <div className="hero-eyebrow">Broadcast Automation · V1</div>
            <h1 className="hero-title">
              <span className="g">The New Age</span><br/>
              <span className="b">of Broadcast</span><br/>
              <span className="g">Automation</span>
            </h1>
            <p className="hero-sub">Reliability isn't a feature — it's the foundation. 24/7 set-and-forget recording for professional broadcast environments.</p>
            <div className="hero-ctas">
              <button className="cta-main" onClick={() => (user ? setPage("download") : onSignIn())}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 3v13M6 11l6 6 6-6"/><path d="M3 21h18"/></svg>
                {user ? "Download Free" : "Sign in to Download"}
              </button>
              <button className="cta-ghost" onClick={() => setPage("features")}>Explore Features</button>
            </div>
          </div>
          <div className="hero-right">
            <HeroCarousel />
          </div>
        </div>
      </div>
      <div className="highlights" aria-label="Highlights">
        <div className="highlights-inner">
          {HERO_TAGS.map((t) => (
            <span key={t} className="hero-tag hero-tag--big">{t}</span>
          ))}
        </div>
      </div>
      {/* Features */}
      <div className="band-features">
        <div className="band-inner">
          <div className="section-eyebrow">What It Does</div>
          <h2 className="section-title">The Complete Broadcast Stack</h2>
          <div className="feat-grid">
            {FEATURES.map(f => (
              <div key={f.n} className="feat-card">
                <div className="feat-num">{f.n}</div>
                <div className="feat-name">{f.name}</div>
                <div className="feat-desc">{f.desc}</div>
                <div className="feat-tag">{f.tag}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Pipeline */}
      <div className="band-pipeline">
        <div className="band-inner">
          <div className="section-eyebrow">Signal to Archive</div>
          <h2 className="section-title">The Recording Pipeline</h2>
          <div className="pipe-steps">
            {PIPELINE.map((s,i) => (
              <div key={s.n} className="pipe-step" style={{position:"relative"}}>
                {i < PIPELINE.length-1 && <div className="pipe-arrow">›</div>}
                <div className="pipe-step-n">{s.n}</div>
                <div className="pipe-step-t">{s.t}</div>
                <div className="pipe-step-d">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Specs */}
      <div className="band-specs">
        <div className="band-inner">
          <div className="section-eyebrow">Technical Foundation</div>
          <h2 className="section-title">Under the <span style={{color:T.gold2}}>Hood</span></h2>
          <div className="specs-grid">
            {SPECS.map(s => (
              <div key={s.k} className="spec-cell">
                <div className="spec-k">{s.k}</div>
                <div className={`spec-v ${s.c}`}>{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}
function FeaturesPage({ setPage, user, onSignIn }) {
  return (
    <div>
      <div className="section" style={{paddingTop:80}}>
        <div className="section-eyebrow">Full Feature Breakdown</div>
        <h1 className="section-title">Everything MaurAIR Does</h1>
        <div className="feat-grid">
          {FEATURES.map(f => (
            <div key={f.n} className="feat-card" style={{padding:"32px 28px"}}>
              <div className="feat-num">{f.n}</div>
              <div className="feat-name" style={{fontSize:26}}>{f.name}</div>
              <div className="feat-desc" style={{fontSize:14}}>{f.desc}</div>
              <div className="feat-tag">{f.tag}</div>
            </div>
          ))}
        </div>
        <div style={{textAlign:"center",marginTop:48}}>
          <button className="cta-main" onClick={() => (user ? setPage("download") : onSignIn())} style={{display:"inline-flex",margin:"0 auto"}}>
            {user ? "Download MaurAIR" : "Sign in to Download"}
          </button>
        </div>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}
function PricingPage({ setPage }) {
  const RATE = 136;
  return (
    <div>
      <div className="section section--pricing">
        <div className="section-eyebrow">Pricing</div>
        <h1 className="section-title">Simple Plans. <span style={{color:T.gold2}}>Professional</span> Results.</h1>
        <div className="vault">
          <div className="metal-l"/>
          <div className="metal-r"/>
          <div className="metal-merge"/>
          <div className="divider"/>
          <div className="vault-inner">
            <div className="side side-silver">
              <div className="side-wm">MO</div>
              <div className="side-plan">Monthly</div>
              <div className="side-price">$4.99</div>
              <div className="side-per">/ month</div>
              <div className="side-htg">≈ {Math.round(4.99 * RATE).toLocaleString()} HTG</div>
            </div>
            <div className="side side-gold">
              <div className="side-wm">YR</div>
              <div className="side-badge">★ 2 months free</div>
              <div className="side-plan">Yearly</div>
              <div className="side-price">$49.90</div>
              <div className="side-per">/ year</div>
              <div className="side-htg">≈ {Math.round(49.9 * RATE).toLocaleString()} HTG</div>
            </div>
          </div>
        </div>
        {/* Payment Accounts */}
        <div className="pay-section">
          <div className="pay-section-grain"/>
          <div className="blob blob-mc"/>
          <div className="blob blob-nc"/>
          <div className="blob blob-gold"/>
          <div className="pay-section-label">Send Payment</div>
          <div className="pay-wrap">
            <div className="pay-card mc">
              <div className="orb"/>
              <div className="pay-wm">MON</div>
              <div className="pay-top">
                <span className="pay-badge">MonCash</span>
                <div className="pay-dot-line"/>
              </div>
              <div className="pay-num">4605 6792</div>
              <div className="pay-sub">Include your name in note</div>
            </div>
            <div className="pay-card nc">
              <div className="orb"/>
              <div className="pay-wm">NAT</div>
              <div className="pay-top">
                <span className="pay-badge">NatCash</span>
                <div className="pay-dot-line"/>
              </div>
              <div className="pay-num">3544 6969</div>
              <div className="pay-sub">Include your name in note</div>
            </div>
          </div>
        </div>
        <div className="howpay">
          <div className="howpay-title">Payment Procedure</div>
          <div className="howpay-steps">
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">01</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
              </div>
              <div className="howpay-k">Transfer Funds</div>
              <div className="howpay-v">Send payment via MonCash or NatCash to our official accounts.</div>
            </div>
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">02</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              </div>
              <div className="howpay-k">Verify Receipt</div>
              <div className="howpay-v">
                Send a screenshot to WhatsApp: <span className="mono">+509 46056792</span> or email us.
              </div>
            </div>
            <div className="howpay-step">
              <div className="howpay-badge">
                <span className="howpay-phase">PHASE</span>
                <span className="howpay-n">03</span>
              </div>
              <div className="howpay-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3y-3.5"/></svg>
              </div>
              <div className="howpay-k">Unlock License</div>
              <div className="howpay-v">Receive your unique license code within 24h to activate MaurAIR.</div>
            </div>
          </div>
        </div>        {/* FAQ */}
        <div className="pricing-faq">
          <div className="howpay-title">Frequently Asked Questions</div>
          {[
            {q:"How long until I get my license code?",a:"Within 24 hours of payment confirmation. Usually much faster during business hours (Haiti time)."},
            {q:"Can I switch from Monthly to Yearly?",a:"Yes. Contact us and we'll credit your remaining monthly days toward a yearly plan."},
            {q:"What happens when my license expires?",a:"MaurAIR will notify you 7 days before expiry. Recordings continue for a 3-day grace period after the expiry date."},
            {q:"Can one license cover multiple machines?",a:"One license is for one installation. Contact us for station/multi-seat pricing."},
          ].map(({q,a}) => (
            <div key={q} className="faq-item">
              <div className="faq-q">{q}</div>
              <div className="faq-a">{a}</div>
            </div>
          ))}
        </div>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}
function ChangelogPage({ setPage }) {
  return (
    <div>
      <div className="section">
        <div className="section-eyebrow">Release History</div>
        <h1 className="section-title">Changelog</h1>
        <div className="changelog-list">
          {CHANGELOG.map(entry => (
            <div key={entry.v} className="cl-entry">
              <div className="cl-header">
                <span className="cl-version">{entry.v}</span>
                <span className="cl-date">{entry.date}</span>
              </div>
              <div className="cl-items">
                {entry.items.map((item,i) => (
                  <div key={i} className="cl-item">
                    <span className={`cl-tag ${item.tag}`}>{item.tag}</span>
                    <span>{item.t}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}
function DocsPage({ setPage }) {
  const [active, setActive] = useState("quickstart");
  const section = DOCS_SECTIONS.find(s => s.id === active);
  return (
    <div>
      <div className="section">
        <div className="section-eyebrow">Documentation</div>
        <h1 className="section-title" style={{marginBottom:40}}>MaurAIR Docs</h1>
        <div className="docs-grid">
          <div className="docs-sidebar">
            {DOCS_SECTIONS.map(s => (
              <button key={s.id} className={`docs-nav-item ${active===s.id?"active":""}`} onClick={() => setActive(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
          <div className="docs-content">
            <div className="docs-section-title">{section.title}</div>
            <div className="docs-body">{section.content}</div>
          </div>
        </div>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}
function SupportPage({ setPage }) {
  return (
    <div>
      <div className="section">
        <div className="section-eyebrow">Help Center</div>
        <h1 className="section-title">Support</h1>
        <div className="support-grid">
          {SUPPORT_ISSUES.map(s => (
            <div key={s.t} className="support-card">
              <div className="support-card-title">{s.t}</div>
              <div className="support-card-body">{s.d}</div>
            </div>
          ))}
        </div>
        <div className="support-email">
          <div>
            <div className="support-email-label" style={{marginBottom:6}}>Still stuck? Email support directly.</div>
            <div className="support-email-addr">maurinexus.contact@gmail.com</div>
            <div style={{fontSize:12,color:T.t3,marginTop:6}}>Include your MaurAIR version, Windows version, and logs from <code>%APPDATA%\MaurAIR\Data</code></div>
          </div>
          <button className="cta-main" style={{marginLeft:"auto",flexShrink:0}}>Email Support</button>
        </div>
      </div>
      <Footer setPage={setPage} />
    </div>
  );
}
function DownloadPage({ setPage, user, onSignIn }) {
  if (user) {
    return (
      <div className="dl-gate">
        <div className="dl-card">
          <div className="dl-split">
            <div className="dl-left">
              <div className="dl-logo-row">
                <img src="/maurair-icon.webp" alt="MaurAIR" style={{width:"26px",height:"26px",objectFit:"contain"}}/>
                <span className="dl-wordmark">MaurAIR</span>
              </div>
              <div className="dl-heading">Download Unlocked</div>
              <div className="dl-sub">Your account is ready. Download the Windows installer and enter your license code in Settings after installation.</div>
              <button className="cta-main" style={{width:"100%",justifyContent:"center",marginBottom:12}} onClick={() => { window.location.href = "/download/windows"; }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 3v13M6 11l6 6 6-6"/><path d="M3 21h18"/></svg>
                Download for Windows
              </button>
              <button className="cta-ghost" style={{width:"100%",justifyContent:"center"}} onClick={() => setPage("changelog")}>Release Notes · v1.0.6</button>
              <div className="dl-footer-note" style={{marginTop:16}}>Windows 10 / 11 · NSIS Installer · Context Isolated · ~48MB</div>
            </div>
            <div className="dl-right">
              <div className="dl-benefits-title">After downloading</div>
              {[
                {icon:"📥",t:"Install the app",d:"Run the NSIS setup. Takes about 30 seconds."},
                {icon:"🔑",t:"Enter your license",d:"Go to Settings → License. Paste your code to unlock full access."},
                {icon:"📡",t:"Configure your station",d:"Set your audio device, schedules, and output folders."},
              ].map(b => (
                <div key={b.t} className="dl-benefit">
                  <div className="dl-benefit-icon">{b.icon}</div>
                  <div>
                    <div className="dl-benefit-title">{b.t}</div>
                    <div className="dl-benefit-desc">{b.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="dl-gate">
      <div className="dl-card">
        <div className="dl-split">
          <div className="dl-left">
            <div className="dl-logo-row">
              <img src="/maurair-icon.webp" alt="MaurAIR" style={{width:26,height:26,objectFit:"contain"}}/>
              <span className="dl-wordmark">MaurAIR</span>
            </div>            <div className="dl-heading">Continue to download</div>
            <div className="dl-sub">Sign in with Google to create your account and unlock the Windows installer.</div>
            <button className="google-btn" onClick={onSignIn}>
              <GoogleIcon />
              Continue with Google
            </button>
            <button className="cta-ghost" style={{width:"100%",justifyContent:"center",marginTop:10}} onClick={() => setPage("home")}>Back to site</button>
            <div className="dl-footer-note">No passwords stored on MaurAIR. Google handles authentication securely.</div>
          </div>
          <div className="dl-right">
            <div className="dl-benefits-title">What you get</div>
            {[
              {icon:"⚡",t:"Instant downloads",d:"Your installer link unlocks immediately after sign-in."},
              {icon:"🔑",t:"License redemption",d:"Your email becomes the permanent owner of a license code."},
              {icon:"🛡",t:"Secure by design",d:"No passwords stored. Google handles authentication."},
            ].map(b => (
              <div key={b.t} className="dl-benefit">
                <div className="dl-benefit-icon">{b.icon}</div>
                <div>
                  <div className="dl-benefit-title">{b.t}</div>
                  <div className="dl-benefit-desc">{b.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
function SettingsPage({ user, onSignOut, setPage }) {
  const [code, setCode] = useState("");
  const [licenseStatus, setLicenseStatus] = useState(() => {
    if (user?.licenseCode) {
      return { valid: true, expires: user.licenseExpiresAt, plan: "Verified", code: user.licenseCode };
    }
    return null;
  });

  // Sync state if user object updates
  useEffect(() => {
    if (user?.licenseCode) {
      setLicenseStatus({ valid: true, expires: user.licenseExpiresAt, plan: "Verified", code: user.licenseCode });
    }
  }, [user]);
  const [redeeming, setRedeeming] = useState(false);

  const handleRedeem = async () => {
    if (!code.trim()) return;
    setRedeeming(true);
    try {
      const res = await fetch("/.netlify/functions/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), email: user.email }),
      });
      const data = await res.json();
      if (data.valid) {
        setLicenseStatus({ valid: true, expires: data.expires_at, plan: "Verified", code: code.trim() });
      } else {
        setLicenseStatus({ valid: false });
      }
    } catch {
      setLicenseStatus({ valid: false });
    } finally {
      setRedeeming(false);
    }
  };

  const handleAuthorizeApp = () => {
    const email = encodeURIComponent(user?.email || "");
    const lic = encodeURIComponent(licenseStatus?.code || "");
    const url = "maurair://auth?email=" + email + "&code=" + lic;
    window.location.href = url;
  };

  const copyForApp = () => {
    const text = "Email: " + user?.email + "\nLicense: " + (licenseStatus?.code || "");
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard! Paste these into your MaurAIR App.");
  };

  return (
    <div className="page">
      <div className="settings-wrap">
        <div className="settings-title">Settings</div>
        <div className="settings-sub">Manage your account and license.</div>
        
        {window.location.search.includes("from=app") && (
          <div style={{ background: "rgba(74, 176, 232, 0.1)", border: "1px solid rgba(74, 176, 232, 0.3)", borderRadius: 12, padding: 16, marginBottom: 24 }}>
            <div style={{ color: "#4ab0e8", fontWeight: 700, fontSize: 14, marginBottom: 4 }}>MaurAIR App Activation</div>
            <div style={{ color: "#7a8090", fontSize: 13, lineHeight: 1.4, marginBottom: licenseStatus?.valid ? 12 : 0 }}>
              {licenseStatus?.valid ? "Your account is ready. Click authorize to automatically activate your MaurAIR App." : "Your account is found, but no license is redeemed. Enter your code below to activate your account."}
            </div>
            {licenseStatus?.valid && (
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button className="cta-main" onClick={() => { handleAuthorizeApp(); window.history.replaceState({}, "", "/settings"); }} style={{ padding: "8px 16px", fontSize: 13, background: "#4ab0e8", color: "#07080a" }}>
                  Authorize & Open MaurAIR
                </button>
                <button className="cta-ghost" onClick={copyForApp} style={{ padding: "8px 14px", fontSize: 12 }}>
                  Copy Details Manually
                </button>
              </div>
            )}
            {licenseStatus?.valid && (
              <div style={{ marginTop: 12, fontSize: 11, color: "#4ab0e8", opacity: 0.7 }}>
                Did the app not open? Make sure you have MaurAIR installed and click Authorize again.
              </div>
            )}
          </div>
        )}
        <div className="settings-section-title">Account</div>
        <div className="settings-card">
          <div className="settings-row">
            <span className="settings-label">Email</span>
            <span className="settings-val">{user?.email}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Status</span>
            <span className="settings-val green">Signed in</span>
          </div>
        </div>

        <div className="settings-section-title">License</div>
        <div className="settings-card">
          {licenseStatus?.valid ? (
            <>
              <div className="settings-row">
                <span className="settings-label">Plan</span>
                <span className="settings-val gold">{licenseStatus.plan}</span>
              </div>
              <div className="settings-row">
                <span className="settings-label">Code</span>
                <span className="settings-val mono" style={{ fontSize: 11, letterSpacing: 0.5 }}>{licenseStatus.code}</span>
              </div>
              <div className="settings-row">
                <span className="settings-label">Expires</span>
                <span className="settings-val green">{licenseStatus.expires ? new Date(licenseStatus.expires).toLocaleDateString() : "Never"}</span>
              </div>
            </>
          ) : (
            <>
              <div className="settings-row">
                <span className="settings-label">Status</span>
                <span className="settings-val">{licenseStatus?.valid === false ? "Invalid code" : "No license redeemed"}</span>
              </div>
              <div className="license-input-row">
                <input className="license-input" placeholder="MAUR-XXXX-XXXX" value={code} onChange={e => setCode(e.target.value)} />
                <button className="license-redeem-btn" onClick={handleRedeem} disabled={redeeming}>
                  {redeeming ? "..." : "Redeem"}
                </button>
              </div>
            </>
          )}
        </div>
        <div style={{ marginTop: 32, display: "flex", gap: 12 }}>
          <button className="logout-btn" onClick={onSignOut}>Sign out</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("from") === "app" ? "settings" : "home";
  });
  const [user, setUser] = useState(null);
  const [googleClientId, setGoogleClientId] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastId = useRef(0);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  useEffect(() => {
    // Initial data fetch
    const init = async () => {
      try {
        const [authRes, meRes] = await Promise.all([
          fetch("/.netlify/functions/oauth_config").then(r => r.json()),
          fetch("/.netlify/functions/me").then(r => r.json())
        ]);
        
        if (authRes.googleClientId) {
          setGoogleClientId(authRes.googleClientId);
        }
        
        if (meRes.success && meRes.user) {
          setUser(meRes.user);
        }
      } catch (err) {
        console.error("Failed to init app", err);
      }
    };
    init();
  }, []);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("from") === "app") {
      if (user) {
        setPage("settings");
      } else if (page === "home" && !authOpen) {
        setAuthOpen(true);
      }
    }
  }, [user, page, authOpen]);
  const showToast = (msg, color) => {
    const id = ++toastId.current;
    setToast({ msg, color, id });
  };
  const handleAuthed = (u) => {
    setUser(u);
    setAuthOpen(false);
    showToast("Signed in as " + u.email, "green");
    const params = new URLSearchParams(window.location.search);
    if (params.get("from") === "app") setPage("settings")
  };
  const handleSignOut = async () => {
    try {
      await fetch("/.netlify/functions/logout", { method: "POST" });
      setUser(null);
      setPage("home");
      showToast("Signed out", "");
    } catch (err) {
      showToast("Logout failed", "red");
    }
  };
  const openAuth = () => setAuthOpen(true);
  const renderPage = () => {
    switch(page) {
      case "home":      return <HomePage setPage={setPage} onSignIn={openAuth} user={user} />;
      case "features":  return <FeaturesPage setPage={setPage} user={user} onSignIn={openAuth} />;
      case "pricing":   return <PricingPage setPage={setPage} />;
      case "changelog": return <ChangelogPage setPage={setPage} />;
      case "docs":      return <DocsPage setPage={setPage} />;
      case "support":   return <SupportPage setPage={setPage} />;
      case "download":  return <DownloadPage setPage={setPage} user={user} onSignIn={openAuth} />;
      case "settings":  return <SettingsPage user={user} onSignOut={handleSignOut} setPage={setPage} />;
      default:          return <HomePage setPage={setPage} onSignIn={openAuth} user={user} />;
    }
  };
  return (
    <>
      <SiteBackground />
      <div className="site-content">
        <Nav page={page} setPage={setPage} user={user} onSignIn={openAuth} onSignOut={handleSignOut} />
        <div className="page">{renderPage()}</div>
      </div>
      <AuthModal 
        open={authOpen} 
        onClose={() => setAuthOpen(false)} 
        onAuthed={handleAuthed} 
        googleClientId={googleClientId}
      />
      {toast && <Toast key={toast.id} msg={toast.msg} color={toast.color} onDone={() => setToast(null)} />}
    </>
  );
}