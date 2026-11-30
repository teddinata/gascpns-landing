// Prerenders the public pages of www after `react-scripts build`: every page gets its H1, text, links, title, meta,
// canonical and JSON-LD in the HTML itself, plus sitemap.xml. The formasi pages come from the API's SEO export.
// Env: BUILD_PATH (same as react-scripts), FORMASI_SEO_URL (default production API), PRERENDER_SKIP_FORMASI=1 to build without formasi pages.
import { build } from "esbuild";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// The server builds into BUILD_PATH (build.next) and swaps it live afterwards.
const OUT = resolve(ROOT, process.env.BUILD_PATH || "build");
const SITE = "https://www.gascpns.id";
const SEO_URL = process.env.FORMASI_SEO_URL || "https://api.gascpns.id/api/v1/formasi/seo";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const jsonScript = (data) => JSON.stringify(data).replace(/</g, "\\u003c");

async function fetchSeo() {
  if (process.env.PRERENDER_SKIP_FORMASI === "1") return null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(SEO_URL, { signal: AbortSignal.timeout(90000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.prodi)) throw new Error("unexpected export format");
      return data;
    } catch (e) {
      console.warn(`formasi export attempt ${attempt} failed: ${e.message}`);
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 5000 * attempt));
    }
  }
  return null;
}

async function loadRenderer() {
  const outfile = join(ROOT, "node_modules", ".cache", "prerender", "ssr.mjs");
  await build({
    entryPoints: [join(ROOT, "src", "ssr.js")],
    bundle: true,
    platform: "node",
    format: "esm",
    outfile,
    jsx: "automatic",
    // React's CommonJS build requires Node built-ins; give the ESM bundle a real require.
    banner: { js: 'import { createRequire as __cr } from "node:module"; const require = __cr(import.meta.url);' },
    loader: { ".js": "jsx", ".css": "empty", ".png": "empty", ".svg": "empty" },
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env.REACT_APP_API_BASE": "undefined",
    },
    logLevel: "warning",
  });
  return import(pathToFileURL(outfile).href + `?t=${Date.now()}`);
}

function page(template, { path, title, description, html, data, jsonLd = [] }) {
  const url = SITE + (path === "/" ? "/" : path);
  let out = template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${esc(description)}"/>`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, () => `<meta property="og:title" content="${esc(title)}"/>`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, () => `<meta property="og:description" content="${esc(description)}"/>`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, () => `<meta property="og:url" content="${esc(url)}"/>`)
    .replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/, () => `<meta name="twitter:title" content="${esc(title)}"/>`)
    .replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/, () => `<meta name="twitter:description" content="${esc(description)}"/>`);
  const head =
    `<link rel="canonical" href="${esc(url)}"/>` +
    jsonLd.map((j) => `<script type="application/ld+json">${jsonScript(j)}</script>`).join("") +
    (data ? `<script id="page-data" type="application/json">${jsonScript(data)}</script>` : "");
  // Function replacers: the page HTML may contain "$" sequences that a replacement string would interpret.
  out = out.replace("</head>", () => `${head}</head>`).replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
  if (!out.includes(`<div id="root">${html.slice(0, 40)}`)) throw new Error(`root not filled for ${path}`);
  return out;
}

const crumbs = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })),
});

async function write(path, html) {
  const file = path === "/" ? join(OUT, "index.html") : join(OUT, path.slice(1), "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html);
}

const template = await readFile(join(OUT, "index.html"), "utf8");
const { render, angka, titleCase } = await loadRenderer();
const seo = await fetchSeo();
const today = new Date().toISOString().slice(0, 10);
const sitemap = [];
const add = async (opts, lastmod = today) => {
  await write(opts.path, page(template, { ...opts, html: render(opts.path, opts.data ?? null) }));
  sitemap.push({ loc: SITE + (opts.path === "/" ? "/" : opts.path), lastmod });
};

await add({
  path: "/",
  title: "GASCPNS: Tryout CAT SKD CPNS, Cek Formasi CPNS 2026, Kalkulator SKD",
  description:
    "Coba soal CAT BKN dengan timer 54 detik, cek formasi CPNS 2026 yang menerima ijazahmu, hitung jarak skor SKD ke zona aman, lalu latihan tryout dengan pembahasan di GASCPNS.",
  jsonLd: [
    { "@context": "https://schema.org", "@type": "Organization", name: "GASCPNS", url: SITE + "/", logo: SITE + "/logo-gascpns-biru.png" },
    { "@context": "https://schema.org", "@type": "WebSite", name: "GASCPNS", url: SITE + "/" },
  ],
});
await add({
  path: "/tryout-skd-cpns",
  title: "Tryout SKD CPNS Gratis: Simulasi CAT BKN 110 Soal | GASCPNS",
  description:
    "Tryout SKD CPNS dengan format CAT BKN: 110 soal TWK, TIU, TKP dalam 100 menit, dinilai otomatis dan ada pembahasan. Coba 3 soal tanpa daftar, lalu ambil tryout gratis.",
  jsonLd: [crumbs([["Beranda", "/"], ["Tryout SKD CPNS", "/tryout-skd-cpns"]])],
});
await add({
  path: "/kalkulator-skor-skd",
  title: "Kalkulator Skor SKD CPNS: Cek Ambang Batas dan Zona Aman | GASCPNS",
  description:
    "Hitung skor SKD dari nilai TWK, TIU, dan TKP: cek ambang batas 65, 80, 166, total skor dari 550, dan berapa poin lagi menuju zona aman instansi pusat atau daerah.",
  jsonLd: [crumbs([["Beranda", "/"], ["Kalkulator skor SKD", "/kalkulator-skor-skd"]])],
});

if (seo) {
  const base = "/formasi-cpns-2026";
  const common = { seleksi: seo.seleksi, data_per: seo.data_per, zona: seo.zona };
  const lastmod = (seo.data_per || today).slice(0, 10);
  const labels = Object.fromEntries(seo.jenjang.map((j) => [j.slug, j.label]));
  const top = {};
  for (const p of seo.prodi) (top[p.jenjang] ||= []).length < 12 && top[p.jenjang].push({ kode: p.kode, slug: p.slug, kursi: p.kursi });

  await add(
    {
      path: base,
      title: "Formasi CPNS 2026 per Jurusan: Kursi, Instansi, dan Gaji per Prodi | GASCPNS",
      description: `Daftar formasi CPNS 2026 per jenjang dan program studi dari data SSCASN: ${angka(seo.prodi.length)} halaman prodi dengan instansi, jumlah kursi, penempatan, gaji, dan batas usia.`,
      data: { ...common, jenjang: seo.jenjang, top },
      jsonLd: [crumbs([["Beranda", "/"], ["Formasi CPNS 2026", base]])],
    },
    lastmod
  );

  for (const j of seo.jenjang) {
    const prodi = seo.prodi.filter((p) => p.jenjang === j.slug).map(({ kode, slug, kursi, formasi }) => ({ kode, slug, kursi, formasi }));
    const kecil = seo.kecil.filter((p) => p.jenjang === j.slug).map(({ kode, kursi, formasi }) => ({ kode, kursi, formasi }));
    if (!prodi.length && !kecil.length) continue;
    await add(
      {
        path: `${base}/${j.slug}`,
        title: `Formasi CPNS 2026 Lulusan ${j.label}: ${angka(j.kursi)} Kursi | GASCPNS`,
        description: `${angka(j.formasi)} formasi CPNS 2026 menerima lulusan ${j.label}. Pilih program studi yang sama dengan ijazahmu untuk melihat instansi, kursi, gaji, dan batas usianya.`,
        data: { ...common, jenjang: j, prodi, kecil },
        jsonLd: [crumbs([["Beranda", "/"], ["Formasi CPNS 2026", base], [j.label, `${base}/${j.slug}`]])],
      },
      lastmod
    );
  }

  for (const p of seo.prodi) {
    const nama = titleCase(p.kode);
    const path = `${base}/${p.jenjang}/${p.slug}`;
    await add(
      {
        path,
        title: `Formasi CPNS 2026 ${nama}: ${angka(p.kursi)} Kursi di ${angka(p.instansi)} Instansi | GASCPNS`,
        description:
          `${angka(p.formasi)} formasi CPNS 2026 menerima ijazah ${nama}, total ${angka(p.kursi)} kursi. ` +
          (p.per_instansi[0] ? `Terbanyak di ${p.per_instansi[0].instansi}. ` : "") +
          "Lihat jabatan, penempatan, gaji, batas usia, dan dokumen yang diminta.",
        data: { ...common, prodi: p, jenjang_label: labels[p.jenjang] },
        jsonLd: [crumbs([["Beranda", "/"], ["Formasi CPNS 2026", base], [labels[p.jenjang], `${base}/${p.jenjang}`], [nama, path]])],
      },
      lastmod
    );
  }
}

// 404 page for the web server's error_page; not in the sitemap.
await writeFile(
  join(OUT, "404.html"),
  page(template, { path: "/404", title: "Halaman tidak ditemukan | GASCPNS", description: "Halaman ini tidak ada di GASCPNS.", html: render("/halaman-tidak-ada", null) }).replace(
    /<link rel="canonical"[^>]*>/,
    '<meta name="robots" content="noindex"/>'
  )
);

await writeFile(
  join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    sitemap.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`).join("\n") +
    "\n</urlset>\n"
);
await rm(join(ROOT, "node_modules", ".cache", "prerender"), { recursive: true, force: true });
console.log(`prerendered ${sitemap.length} pages${seo ? "" : " (formasi pages skipped)"}`);
