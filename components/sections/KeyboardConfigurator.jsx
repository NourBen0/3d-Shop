"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";

// ─── Themes matching the reference images ──────────────────────────────
const THEMES = [
  {
    name: "Magic",
    preview: ["#29ABE2", "#7B52AB", "#E8175D"],
    case: "#111116",
    alphas: "#29ABE2",
    mods: "#7B52AB",
    accent: "#E8175D",
  },
  {
    name: "Dragon",
    preview: ["#C8C0B0", "#D45A1A", "#111116"],
    case: "#111116",
    alphas: "#C8C0B0",
    mods: "#D45A1A",
    accent: "#111116",
  },
  {
    name: "Gold",
    preview: ["#C8C0B0", "#2D5A3D", "#2D5A3D"],
    case: "#9aA090",
    alphas: "#C8C0B0",
    mods: "#2D5A3D",
    accent: "#2D5A3D",
  },
];

const ACCENT_COLORS = [
  { name: "Crimson",  hex: "#E8175D" },
  { name: "Electric", hex: "#29ABE2" },
  { name: "Violet",   hex: "#7B52AB" },
  { name: "Ember",    hex: "#D45A1A" },
  { name: "Forest",   hex: "#2D5A3D" },
  { name: "Gold",     hex: "#C9A84C" },
  { name: "Slate",    hex: "#444455" },
  { name: "Onyx",     hex: "#111116" },
];

const ALPHA_COLORS = [
  { name: "Sky",      hex: "#29ABE2" },
  { name: "Chalk",    hex: "#C8C0B0" },
  { name: "Graphite", hex: "#444455" },
  { name: "Cream",    hex: "#EDE8DC" },
  { name: "Ivory",    hex: "#F0EBE0" },
  { name: "Carbon",   hex: "#1e1e26" },
];

const MOD_COLORS = [
  { name: "Violet",  hex: "#7B52AB" },
  { name: "Ember",   hex: "#D45A1A" },
  { name: "Forest",  hex: "#2D5A3D" },
  { name: "Onyx",    hex: "#111116" },
  { name: "Navy",    hex: "#1A2A5E" },
  { name: "Slate",   hex: "#444455" },
];

const CASE_COLORS = [
  { name: "Onyx",     hex: "#111116" },
  { name: "Ash",      hex: "#9aA090" },
  { name: "Midnight", hex: "#0d1222" },
  { name: "Gunmetal", hex: "#2a2a35" },
  { name: "Pearl",    hex: "#e0ddd8" },
  { name: "Rose",     hex: "#8a5a5a" },
];

const SWITCH_TYPES = [
  { name: "Linear",   sub: "Silent · smooth" },
  { name: "Tactile",  sub: "Bump · satisfying" },
  { name: "Clicky",   sub: "Click · audible" },
];

// ─── 65% layout ────────────────────────────────────────────────────────
const G = 0.09; // gap between keys

function buildLayout() {
  const keys = [];
  const mk = (x, z, w, d, type) => ({ x, z, w, d, type });

  // Row 0 — numbers
  let x = 0;
  keys.push(mk(x, 0, 1, 1, "accent")); x += 1 + G;        // ESC
  for (let i = 0; i < 12; i++) { keys.push(mk(x, 0, 1, 1, "alpha")); x += 1 + G; }
  keys.push(mk(x, 0, 2, 1, "mod")); x += 2 + G;            // Backspace
  keys.push(mk(x, 0, 1, 1, "nav"));                        // Del

  // Row 1 — QWERTY
  x = 0;
  keys.push(mk(x, 1+G, 1.5, 1, "mod")); x += 1.5+G;       // Tab
  for (let i = 0; i < 12; i++) { keys.push(mk(x, 1+G, 1, 1, "alpha")); x += 1+G; }
  keys.push(mk(x, 1+G, 1.5, 1, "mod")); x += 1.5+G;       // backslash
  keys.push(mk(x, 1+G, 1, 1, "nav"));                      // PgUp

  // Row 2 — ASDF
  x = 0;
  keys.push(mk(x, 2+2*G, 1.75, 1, "mod")); x += 1.75+G;   // CapsLock
  for (let i = 0; i < 11; i++) { keys.push(mk(x, 2+2*G, 1, 1, "alpha")); x += 1+G; }
  keys.push(mk(x, 2+2*G, 2.25, 1, "mod")); x += 2.25+G;   // Enter
  keys.push(mk(x, 2+2*G, 1, 1, "nav"));                    // PgDn

  // Row 3 — ZXCV
  x = 0;
  keys.push(mk(x, 3+3*G, 2.25, 1, "mod")); x += 2.25+G;   // LShift
  for (let i = 0; i < 10; i++) { keys.push(mk(x, 3+3*G, 1, 1, "alpha")); x += 1+G; }
  keys.push(mk(x, 3+3*G, 1.75, 1, "mod")); x += 1.75+G;   // RShift
  keys.push(mk(x, 3+3*G, 1, 1, "nav"));                    // Up

  // Row 4 — Space row
  x = 0;
  keys.push(mk(x, 4+4*G, 1.25, 1, "mod")); x += 1.25+G;   // LCtrl
  keys.push(mk(x, 4+4*G, 1,    1, "mod")); x += 1+G;       // Win
  keys.push(mk(x, 4+4*G, 1.25, 1, "mod")); x += 1.25+G;   // LAlt
  keys.push(mk(x, 4+4*G, 6.25, 1, "accent")); x += 6.25+G; // SPACE (accent)
  keys.push(mk(x, 4+4*G, 1,    1, "mod")); x += 1+G;       // RAlt
  keys.push(mk(x, 4+4*G, 1,    1, "mod")); x += 1+G;       // Fn
  keys.push(mk(x, 4+4*G, 1,    1, "mod")); x += 1+G;       // RCtrl
  keys.push(mk(x, 4+4*G, 1,    1, "nav")); x += 1+G;       // Left
  keys.push(mk(x, 4+4*G, 1,    1, "nav")); x += 1+G;       // Down
  keys.push(mk(x, 4+4*G, 1,    1, "nav"));                  // Right

  return keys;
}

// ─── Build keyboard 3D model ────────────────────────────────────────────
function buildKeyboard(scene, cfg) {
  const group = new THREE.Group();
  const layout = buildLayout();

  // Board dimensions
  let maxX = 0, maxZ = 0;
  layout.forEach(k => { maxX = Math.max(maxX, k.x + k.w); maxZ = Math.max(maxZ, k.z + k.d); });

  const PX = 0.42, PZ = 0.42;
  const BW = maxX + PX * 2;
  const BD = maxZ + PZ * 2;
  const BH = 0.52;

  const caseHex = parseInt(cfg.case.replace("#",""), 16);

  // ── Case body ────────────────────────────────────────────────────────
  const bodyGeo = new THREE.BoxGeometry(BW, BH, BD);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: caseHex,
    roughness: 0.22,
    metalness: cfg.case === "#e0ddd8" ? 0.05 : 0.45,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.set(BW/2, 0, BD/2);
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  // Case bottom rim
  const rimGeo = new THREE.BoxGeometry(BW + 0.08, 0.1, BD + 0.06);
  const rimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(caseHex).multiplyScalar(0.6),
    roughness: 0.18, metalness: 0.55,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.set(BW/2, -BH/2 - 0.03, BD/2);
  group.add(rim);

  // Rubber feet
  [[1.2, -BH/2 - 0.09, 0.3],[BW-1.2, -BH/2 - 0.09, 0.3],
   [1.2, -BH/2 - 0.09, BD-0.3],[BW-1.2, -BH/2 - 0.09, BD-0.3]].forEach(([fx,fy,fz]) => {
    const fGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.1, 8);
    const fMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.9 });
    const f = new THREE.Mesh(fGeo, fMat);
    f.position.set(fx, fy, fz);
    group.add(f);
  });

  // ── Key materials ─────────────────────────────────────────────────
  const toHex = s => parseInt(s.replace("#",""), 16);
  const mkMat = (hex, em) => new THREE.MeshStandardMaterial({
    color: hex,
    roughness: 0.68, metalness: 0.02,
    ...(em ? { emissive: new THREE.Color(em), emissiveIntensity: 0.5 } : {}),
  });

  const mats = {
    alpha:  mkMat(toHex(cfg.alphas)),
    mod:    mkMat(toHex(cfg.mods)),
    accent: mkMat(toHex(cfg.accent)),
    nav:    mkMat(toHex(cfg.mods)),
  };

  // ── Build each key ────────────────────────────────────────────────
  const KEY_H = 0.30;
  const topY = BH/2 + KEY_H/2 - 0.02;

  layout.forEach(k => {
    const kw = k.w - G * 0.5;
    const kd = k.d - G * 0.5;
    const mat = mats[k.type] || mats.alpha;

    // Key body
    const geo = new THREE.BoxGeometry(kw, KEY_H, kd);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(PX + k.x + kw/2, topY, PZ + k.z + kd/2);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    // Top dish — slightly lighter, recessed look (CORRECTED)
    const dw = kw - 0.14, dd = kd - 0.14;
    if (dw > 0.08 && dd > 0.08) {
      const dishGeo = new THREE.BoxGeometry(dw, 0.025, dd);
      // CORRECTION: Utiliser une méthode manuelle pour éclaircir la couleur
      const r = mat.color.r;
      const g = mat.color.g;
      const b = mat.color.b;
      const lightColor = new THREE.Color(
        Math.min(r * 1.2, 1),
        Math.min(g * 1.2, 1),
        Math.min(b * 1.2, 1)
      );
      const dishMat = new THREE.MeshStandardMaterial({ 
        color: lightColor, 
        roughness: 0.75, 
        metalness: 0 
      });
      const dish = new THREE.Mesh(dishGeo, dishMat);
      dish.position.set(PX + k.x + kw/2, topY + KEY_H/2 + 0.003, PZ + k.z + kd/2);
      group.add(dish);
    }
  });

  // Center + tilt
  group.position.set(-BW/2, 0, -BD/2);
  group.rotation.x = THREE.MathUtils.degToRad(-15);
  scene.add(group);
  return group;
}

// ─── Scene init ───────────────────────────────────────────────────────
function initScene(canvas) {
  const W = canvas.clientWidth || 800, H = canvas.clientHeight || 500;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, W/H, 0.1, 100);
  camera.position.set(0, 8.5, 13);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0x334466, 0.65));

  // Main directional light
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
  keyLight.position.set(4, 14, 10);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -16;
  keyLight.shadow.camera.right = 16;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -12;
  scene.add(keyLight);

  // Fill light
  const fillLight = new THREE.DirectionalLight(0x6688cc, 0.85);
  fillLight.position.set(-8, 5, -4);
  scene.add(fillLight);

  // Rim light
  const rimLight = new THREE.DirectionalLight(0x8899ff, 0.4);
  rimLight.position.set(0, -2, -10);
  scene.add(rimLight);

  // Desk
  const desk = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({ color: 0x0c0c14, roughness: 0.95, metalness: 0.1 })
  );
  desk.rotation.x = -Math.PI/2;
  desk.position.y = -1.55;
  desk.receiveShadow = true;
  scene.add(desk);

  // Particles
  const pp = new Float32Array(600 * 3);
  for (let i = 0; i < pp.length; i++) pp[i] = (Math.random() - 0.5) * 32;
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x4466aa, size: 0.032, transparent: true, opacity: 0.28 })));

  return { renderer, scene, camera };
}

// ─── Orbit ───────────────────────────────────────────────────────────
function makeOrbit(camera, canvas) {
  let drag = false, px = 0, py = 0;
  let az = 0, pol = 0.44, taz = 0, tpol = 0.44;
  const R = 15.5;
  const pt = e => e.touches ? e.touches[0] : e;
  const dn = e => { drag = true; px = pt(e).clientX; py = pt(e).clientY; };
  const mv = e => {
    if (!drag) return;
    taz -= (pt(e).clientX - px) * 0.007;
    tpol = Math.max(0.15, Math.min(1.1, tpol + (pt(e).clientY - py) * 0.006));
    px = pt(e).clientX; py = pt(e).clientY;
  };
  const up = () => { drag = false; };
  canvas.addEventListener("mousedown", dn); canvas.addEventListener("mousemove", mv);
  canvas.addEventListener("mouseup", up);   canvas.addEventListener("mouseleave", up);
  canvas.addEventListener("touchstart", dn, {passive:true});
  canvas.addEventListener("touchmove", mv,  {passive:true});
  canvas.addEventListener("touchend", up);
  const update = () => {
    az  += (taz  - az)  * 0.07;
    pol += (tpol - pol) * 0.07;
    camera.position.set(R*Math.sin(az)*Math.sin(pol), R*Math.cos(pol), R*Math.cos(az)*Math.sin(pol));
    camera.lookAt(0, 0.3, 0);
  };
  const dispose = () => {
    canvas.removeEventListener("mousedown", dn); canvas.removeEventListener("mousemove", mv);
    canvas.removeEventListener("mouseup", up);   canvas.removeEventListener("mouseleave", up);
    canvas.removeEventListener("touchstart", dn); canvas.removeEventListener("touchmove", mv);
    canvas.removeEventListener("touchend", up);
  };
  return { update, dispose };
}

// ─── Main component ───────────────────────────────────────────────────
export default function KeyboardConfigurator() {
  const canvasRef = useRef(null);
  const refs = useRef({});
  const clock = useRef(new THREE.Clock());

  const [cfg, setCfg] = useState({
    case: "#111116", alphas: "#29ABE2", mods: "#7B52AB",
    accent: "#E8175D", switchType: "Linear",
  });
  const [tab, setTab] = useState("theme");
  const set = useCallback((k, v) => setCfg(p => ({ ...p, [k]: v })), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { renderer, scene, camera } = initScene(canvas);
    const orbit = makeOrbit(camera, canvas);
    refs.current = { renderer, scene, camera, orbit };

    let raf;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      orbit.update();
      if (refs.current.kb)
        refs.current.kb.position.y = Math.sin(clock.current.getElapsedTime() * 0.55) * 0.07;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); orbit.dispose(); window.removeEventListener("resize", onResize); renderer.dispose(); };
  }, []);

  useEffect(() => {
    const { scene, kb } = refs.current;
    if (!scene) return;
    if (kb) scene.remove(kb);
    refs.current.kb = buildKeyboard(scene, cfg);
  }, [cfg]);

  const price = (79.99
    + (cfg.switchType === "Clicky" ? 8 : cfg.switchType === "Tactile" ? 5 : 0)
  ).toFixed(2);

  const TABS = ["theme","case","alphas","mods","accent","switch"];

  return (
    <div style={{
      fontFamily: "'DM Sans','Helvetica Neue',sans-serif",
      background: "#08080f", color: "#dde0f0",
      minHeight: "100vh", display: "flex", flexDirection: "column", overflow: "hidden",
    }}>
      {/* Header */}
      <header style={{
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"14px 24px",
        borderBottom:"1px solid rgba(255,255,255,0.055)",
        background:"rgba(8,8,15,0.88)", backdropFilter:"blur(12px)",
        position:"sticky", top:0, zIndex:20,
      }}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:22}}>⌨</span>
          <span style={{fontWeight:700,fontSize:15,letterSpacing:"0.03em"}}>KeyForge</span>
          <span style={{color:"rgba(255,255,255,0.2)",margin:"0 4px"}}>/</span>
          <span style={{fontSize:13,color:"rgba(255,255,255,0.4)"}}>Studio</span>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{display:"flex",gap:5}}>
            {[cfg.alphas,cfg.mods,cfg.accent].map((c,i)=>(
              <div key={i} style={{width:13,height:13,borderRadius:"50%",background:c,border:"1px solid rgba(255,255,255,0.18)",boxShadow:`0 0 7px ${c}99`}}/>
            ))}
          </div>
          <button style={{background:"linear-gradient(135deg,#4466ff,#8844ff)",border:"none",borderRadius:9,padding:"9px 20px",color:"#fff",fontWeight:700,fontSize:13,cursor:"pointer"}}>
            Add to Cart — ${price}
          </button>
        </div>
      </header>

      {/* Main */}
      <main style={{display:"flex",flex:1,minHeight:0,overflow:"hidden"}}>

        {/* 3D Viewport */}
        <div style={{flex:1,position:"relative",minHeight:420}}>
          <canvas ref={canvasRef} style={{width:"100%",height:"100%",display:"block",cursor:"grab"}}/>

          {/* Zone badges */}
          <div style={{position:"absolute",top:14,left:14,display:"flex",flexDirection:"column",gap:5}}>
            {[{l:"Alphas",c:cfg.alphas},{l:"Mods",c:cfg.mods},{l:"Accent",c:cfg.accent},{l:"Case",c:cfg.case}].map(({l,c})=>(
              <div key={l} style={{display:"flex",alignItems:"center",gap:8,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:8,padding:"4px 10px",fontSize:11}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:c,boxShadow:`0 0 5px ${c}`}}/>
                <span style={{color:"rgba(255,255,255,0.4)"}}>{l}</span>
              </div>
            ))}
          </div>

          <div style={{position:"absolute",bottom:16,left:"50%",transform:"translateX(-50%)",background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:20,padding:"5px 14px",fontSize:10,color:"rgba(255,255,255,0.35)",letterSpacing:"0.08em",pointerEvents:"none"}}>
            DRAG TO ROTATE
          </div>
        </div>

        {/* Config panel */}
        <aside style={{width:290,background:"rgba(10,10,18,0.98)",borderLeft:"1px solid rgba(255,255,255,0.055)",display:"flex",flexDirection:"column",overflow:"hidden"}}>

          {/* Tabs */}
          <div style={{display:"flex",flexWrap:"wrap",borderBottom:"1px solid rgba(255,255,255,0.055)",padding:"4px 8px 0",gap:2}}>
            {TABS.map(t=>(
              <button key={t} onClick={()=>setTab(t)} style={{padding:"9px 10px",background:"none",border:"none",borderBottom:tab===t?"2px solid #6677ff":"2px solid transparent",color:tab===t?"#a0b0ff":"rgba(255,255,255,0.35)",fontWeight:tab===t?600:400,fontSize:11,cursor:"pointer",textTransform:"uppercase",letterSpacing:"0.06em",transition:"all 0.15s"}}>
                {t}
              </button>
            ))}
          </div>

          <div style={{flex:1,overflowY:"auto",padding:"18px 16px"}}>

            {/* Theme presets */}
            {tab==="theme" && (
              <div>
                <Label>Quick Themes</Label>
                <p style={{fontSize:12,color:"rgba(255,255,255,0.3)",lineHeight:1.7,marginBottom:16}}>
                  Inspired by the keyboard collection. Customise each zone individually.
                </p>
                {THEMES.map(t=>(
                  <button key={t.name} onClick={()=>setCfg(p=>({...p,case:t.case,alphas:t.alphas,mods:t.mods,accent:t.accent}))} style={{
                    display:"flex",alignItems:"center",gap:12,width:"100%",padding:"13px 14px",marginBottom:8,
                    background:cfg.alphas===t.alphas&&cfg.mods===t.mods?"rgba(100,120,255,0.13)":"rgba(255,255,255,0.03)",
                    border:cfg.alphas===t.alphas&&cfg.mods===t.mods?"1px solid rgba(100,120,255,0.45)":"1px solid rgba(255,255,255,0.06)",
                    borderRadius:12,cursor:"pointer",transition:"all 0.15s",
                  }}>
                    <div style={{display:"flex",gap:3,flexShrink:0}}>
                      {t.preview.map((c,i)=>(
                        <div key={i} style={{width:i===1?26:10,height:26,borderRadius:4,background:c,border:"1px solid rgba(255,255,255,0.12)"}}/>
                      ))}
                    </div>
                    <span style={{fontSize:13,fontWeight:500,color:"rgba(255,255,255,0.8)"}}>{t.name}</span>
                  </button>
                ))}
              </div>
            )}

            {tab==="case"   && <div><Label>Case Color</Label><Swatches colors={CASE_COLORS}   value={cfg.case}   onChange={v=>set("case",v)}/></div>}
            {tab==="alphas" && <div><Label>Alpha Keys</Label><p style={{fontSize:12,color:"rgba(255,255,255,0.3)",lineHeight:1.7,marginBottom:14}}>Main letter &amp; number keycaps.</p><Swatches colors={ALPHA_COLORS} value={cfg.alphas} onChange={v=>set("alphas",v)}/></div>}
            {tab==="mods"   && <div><Label>Modifier Keys</Label><p style={{fontSize:12,color:"rgba(255,255,255,0.3)",lineHeight:1.7,marginBottom:14}}>Shift, Ctrl, Alt, Tab, Enter…</p><Swatches colors={MOD_COLORS}   value={cfg.mods}   onChange={v=>set("mods",v)}/></div>}
            {tab==="accent" && <div><Label>Accent Keys</Label><p style={{fontSize:12,color:"rgba(255,255,255,0.3)",lineHeight:1.7,marginBottom:14}}>ESC &amp; Spacebar — the highlight.</p><Swatches colors={ACCENT_COLORS} value={cfg.accent} onChange={v=>set("accent",v)}/></div>}

            {tab==="switch" && (
              <div>
                <Label>Switch Type</Label>
                <p style={{fontSize:12,color:"rgba(255,255,255,0.3)",lineHeight:1.7,marginBottom:14}}>Hot-swappable. Choose your feel.</p>
                {SWITCH_TYPES.map(s=>(
                  <button key={s.name} onClick={()=>set("switchType",s.name)} style={{
                    display:"block",width:"100%",textAlign:"left",padding:"13px 15px",marginBottom:7,
                    background:cfg.switchType===s.name?"rgba(100,120,255,0.13)":"rgba(255,255,255,0.03)",
                    border:cfg.switchType===s.name?"1px solid rgba(100,120,255,0.5)":"1px solid rgba(255,255,255,0.06)",
                    borderRadius:11,cursor:"pointer",transition:"all 0.15s",
                  }}>
                    <div style={{display:"flex",justifyContent:"space-between"}}>
                      <span style={{fontSize:14,fontWeight:500,color:cfg.switchType===s.name?"#a0b0ff":"#dde0f0"}}>{s.name}</span>
                      {s.name!=="Linear"&&<span style={{fontSize:11,color:"rgba(255,255,255,0.3)"}}>+${s.name==="Clicky"?8:5}</span>}
                    </div>
                    <div style={{fontSize:11,color:"rgba(255,255,255,0.3)",marginTop:3}}>{s.sub}</div>
                  </button>
                ))}
                <ActuationGraph type={cfg.switchType}/>
              </div>
            )}
          </div>

          {/* Footer */}
          <footer style={{padding:"14px 16px",borderTop:"1px solid rgba(255,255,255,0.055)",background:"rgba(6,6,14,0.96)"}}>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.25)",letterSpacing:"0.08em",marginBottom:10}}>SUMMARY</div>
            {[
              ["Base 65%","$79.99"],
              cfg.switchType!=="Linear"&&[`${cfg.switchType} switches`,`+$${cfg.switchType==="Clicky"?"8":"5"}.00`],
            ].filter(Boolean).map(([l,v])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5}}>
                <span style={{color:"rgba(255,255,255,0.4)"}}>{l}</span>
                <span style={{color:"rgba(255,255,255,0.65)"}}>{v}</span>
              </div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",paddingTop:10,marginTop:6,borderTop:"1px solid rgba(255,255,255,0.07)"}}>
              <span style={{fontSize:14,fontWeight:600}}>Total</span>
              <span style={{fontSize:16,fontWeight:700,color:"#a0b0ff"}}>${price}</span>
            </div>
            <button style={{width:"100%",marginTop:12,padding:"12px 0",background:"linear-gradient(135deg,#4466ff,#8844ff)",border:"none",borderRadius:10,color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer",boxShadow:"0 4px 16px rgba(68,102,255,0.35)"}}>
              Add to Cart
            </button>
          </footer>
        </aside>
      </main>
    </div>
  );
}

function Label({children}) {
  return <div style={{fontSize:10,fontWeight:700,letterSpacing:"0.12em",color:"rgba(255,255,255,0.3)",textTransform:"uppercase",marginBottom:14}}>{children}</div>;
}

function Swatches({colors,value,onChange}) {
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
      {colors.map(c=>(
        <button key={c.hex} onClick={()=>onChange(c.hex)} style={{
          display:"flex",flexDirection:"column",alignItems:"center",gap:6,
          padding:"10px 6px",
          background:value===c.hex?"rgba(100,120,255,0.12)":"rgba(255,255,255,0.03)",
          border:value===c.hex?"1px solid rgba(100,120,255,0.55)":"1px solid rgba(255,255,255,0.07)",
          borderRadius:10,cursor:"pointer",transition:"all 0.15s",
        }}>
          <div style={{width:34,height:34,borderRadius:8,background:c.hex,border:"1px solid rgba(255,255,255,0.12)",boxShadow:value===c.hex?`0 0 12px ${c.hex}88`:"none",transition:"box-shadow 0.2s"}}/>
          <span style={{fontSize:10,color:value===c.hex?"#a0b0ff":"rgba(255,255,255,0.4)",textAlign:"center",lineHeight:1.2}}>{c.name}</span>
        </button>
      ))}
    </div>
  );
}

function ActuationGraph({type}) {
  const paths = {
    Linear:  "M 12 58 L 188 8",
    Tactile: "M 12 58 L 88 24 L 108 32 L 188 8",
    Clicky:  "M 12 58 L 88 18 L 88 30 L 108 26 L 188 8",
  };
  return (
    <div style={{marginTop:18,padding:"14px 14px 10px",background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.05)",borderRadius:12}}>
      <div style={{fontSize:10,color:"rgba(255,255,255,0.25)",letterSpacing:"0.08em",marginBottom:8}}>ACTUATION PROFILE</div>
      <svg viewBox="0 0 200 66" style={{width:"100%",height:44}}>
        <line x1="12" y1="62" x2="192" y2="62" stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
        <line x1="12" y1="62" x2="12" y2="5"   stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
        <path d={paths[type]} stroke="#6677ff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <div style={{fontSize:10,color:"rgba(255,255,255,0.2)",textAlign:"center"}}>Keystroke depth →</div>
    </div>
  );
}