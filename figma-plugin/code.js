// BlogEdev — Generador de vistas Mobile & Desktop para Figma
// Crea dos frames: "BlogEdev / Mobile" (390px) y "BlogEdev / Desktop" (1440px)

const C = {
  bg: { r: 0.027, g: 0.059, b: 0.114 },        // #070f1d
  card: { r: 0.055, g: 0.118, b: 0.212 },       // #0e1e36
  border: { r: 0.118, g: 0.212, b: 0.349 },     // #1e3659
  primary: { r: 0.22, g: 0.741, b: 0.973 },     // #38bdf8
  primarySoft: { r: 0.490, g: 0.827, b: 0.988 },// #7dd3fc
  text: { r: 0.973, g: 0.980, b: 0.988 },       // #f8fafc
  muted: { r: 0.580, g: 0.639, b: 0.722 },      // #94a3b8
  secondary: { r: 0.796, g: 0.835, b: 0.882 },  // #cbd5e1
  accent: { r: 0.008, g: 0.518, b: 0.780 },     // #0284c7
};

async function loadFonts() {
  await Promise.all([
    figma.loadFontAsync({ family: "Inter", style: "Regular" }),
    figma.loadFontAsync({ family: "Inter", style: "Medium" }),
    figma.loadFontAsync({ family: "Inter", style: "Semi Bold" }),
    figma.loadFontAsync({ family: "Inter", style: "Bold" }),
    figma.loadFontAsync({ family: "Inter", style: "Extra Bold" }),
  ]);
}

function rect(parent, x, y, w, h, fill, radius = 0, stroke = null) {
  const r = figma.createRectangle();
  r.x = x; r.y = y; r.resize(w, h);
  r.cornerRadius = radius;
  r.fills = [{ type: "SOLID", color: fill }];
  if (stroke) r.strokes = [{ type: "SOLID", color: stroke }];
  parent.appendChild(r);
  return r;
}

function txt(parent, x, y, w, text, size, style, color, lineHeight) {
  const t = figma.createText();
  t.fontName = { family: "Inter", style };
  t.characters = text;
  t.fontSize = size;
  t.fills = [{ type: "SOLID", color }];
  t.resize(w, t.height);
  t.x = x; t.y = y;
  if (lineHeight) t.lineHeight = { value: lineHeight, unit: "PIXELS" };
  parent.appendChild(t);
  return t;
}

function pill(parent, x, y, label, size = 11) {
  const padX = 10, h = 24;
  const t = figma.createText();
  t.fontName = { family: "Inter", style: "Medium" };
  t.characters = label; t.fontSize = size;
  t.fills = [{ type: "SOLID", color: C.primarySoft }];
  const w = t.width + padX * 2;
  const bg = figma.createRectangle();
  bg.x = x; bg.y = y; bg.resize(w, h); bg.cornerRadius = 999;
  bg.fills = [{ type: "SOLID", color: C.primary, opacity: 0.08 }];
  bg.strokes = [{ type: "SOLID", color: C.primary, opacity: 0.25 }];
  parent.appendChild(bg);
  t.x = x + padX; t.y = y + (h - t.height) / 2;
  parent.appendChild(t);
  return w;
}

function header(parent, W, mobile) {
  rect(parent, 0, 0, W, 64, { r: 0.027, g: 0.059, b: 0.114 }, 0, C.border);
  // brand
  const icon = rect(parent, mobile ? 20 : (W - 820) / 2, 15, 34, 34, C.accent, 8, C.primary);
  const bolt = txt(parent, 0, 0, 20, "⚡", 16, "Bold", C.text);
  bolt.x = icon.x + 7; bolt.y = icon.y + 6;
  txt(parent, icon.x + 46, 20, 120, "Edev", 20, "Extra Bold", C.text);
  // nav
  if (mobile) {
    txt(parent, W - 110, 23, 90, "Inicio  GitHub", 13, "Medium", C.muted);
  } else {
    txt(parent, W - (W - 820) / 2 - 140, 23, 140, "Inicio   GitHub", 14, "Medium", C.muted);
  }
}

function profileCard(parent, x, y, W, mobile) {
  const pad = mobile ? 20 : 28;
  const H = mobile ? 300 : 190;
  rect(parent, x, y, W, H, C.card, 16, C.border);
  // avatar
  rect(parent, x + pad, y + pad, 72, 72, C.accent, 36, C.primary);
  const av = txt(parent, 0, 0, 40, "E", 28, "Extra Bold", C.text);
  av.x = x + pad + 22; av.y = y + pad + 18;
  // status
  const sx = mobile ? x + pad : x + pad + 100;
  const sy = mobile ? y + pad + 96 : y + pad;
  rect(parent, sx, sy, 8, 8, { r: 0.29, g: 0.87, b: 0.5 }, 4);
  txt(parent, sx + 14, sy - 4, W - sx - x - pad, "Disponible para nuevos proyectos", 11, "Medium", C.primarySoft);
  const tx = sx, ty = sy + 22;
  txt(parent, tx, ty, mobile ? W - pad * 2 : W - 100 - pad * 2, "Edgar", mobile ? 22 : 24, "Extra Bold", C.text);
  txt(parent, tx, ty + 34, W - pad * 2, "Desarrollador de Software & Tech Enthusiast", 13, "Medium", C.primary);
  txt(parent, tx, ty + 56, mobile ? W - pad * 2 : W - 100 - pad * 2,
    "Blog personal sobre desarrollo de software, algoritmos, proyectos y tecnología.", 12, "Regular", C.muted, 18);
  // skills
  let px = tx, py = ty + (mobile ? 96 : 74);
  const skills = ["Next.js", "React", "JavaScript", "Algoritmos"];
  for (const s of skills) {
    const w = pill(parent, px, py, s);
    px += w + 8;
    if (px > x + W - pad - 60) { px = tx; py += 32; }
  }
  return H;
}

function postCard(parent, x, y, W, title, date, desc) {
  rect(parent, x, y, W, 130, C.card, 14, C.border);
  txt(parent, x + 20, y + 18, W - 40, title, 17, "Bold", C.text);
  txt(parent, x + 20, y + 46, W - 40, "📅  " + date, 12, "Medium", C.muted);
  txt(parent, x + 20, y + 68, W - 40, desc, 12, "Regular", C.secondary, 18);
  txt(parent, x + 20, y + 104, W - 40, "Leer artículo completo →", 12, "Semi Bold", C.primary);
}

function footer(parent, y, W) {
  rect(parent, 0, y, W, 70, { r: 0.02, g: 0.05, b: 0.1 }, 0, C.border);
  txt(parent, 20, y + 14, W - 40, "© 2026 Edev. Desarrollado con Next.js.", 12, "Regular", C.muted);
  txt(parent, 20, y + 34, W - 40, "Explorando código, algoritmos y diseño marino 🌊", 12, "Regular", C.muted);
}

async function buildView(name, W, H, mobile) {
  const page = figma.createFrame();
  page.name = name;
  page.resize(W, H);
  page.fills = [{ type: "SOLID", color: C.bg }];
  header(page, W, mobile);
  const contentX = mobile ? 16 : (W - 820) / 2;
  const contentW = mobile ? W - 32 : 820;
  profileCard(page, contentX, 88, contentW, mobile);
  let y = 88 + (mobile ? 300 : 190) + 32;
  txt(page, contentX, y, 300, "Artículos Recientes", 22, "Extra Bold", C.text);
  txt(page, W - contentX - 90, y + 6, 90, "2 artículos", 13, "Medium", C.muted);
  y += 40;
  postCard(page, contentX, y, contentW, "Primer Post", "12 de junio de 2026", "Introducción a mi blog de desarrollo.");
  y += 146;
  postCard(page, contentX, y, contentW, "Two Integer Sum — NeetCode", "20 de junio de 2026", "Solución y explicación del ejercicio Two Sum.");
  y += 146;
  footer(page, y + 24, W);
  page.resize(W, y + 24 + 70);
  return page;
}

async function main() {
  await loadFonts();
  const mobile = await buildView("BlogEdev / Mobile", 390, 844, true);
  const desktop = await buildView("BlogEdev / Desktop", 1440, 900, false);
  desktop.x = 480;
  figma.currentPage.appendChild(mobile);
  figma.currentPage.appendChild(desktop);
  figma.viewport.scrollAndZoomIntoView([mobile, desktop]);
  figma.notify("✅ Vistas de BlogEdev creadas");
  figma.closePlugin();
}

main();
