// The public pages of www. Each path is prerendered at build time (scripts/prerender.mjs) and also renders in the
// browser from the same page data, so the HTML Google reads and the page people use are the same.
export const FORMASI_BASE = "/formasi-cpns-2026";

export function matchRoute(rawPath) {
  const path = (rawPath || "/").replace(/\/+$/, "") || "/";
  if (path === "/") return { name: "home" };
  if (path === "/kalkulator-skor-skd") return { name: "kalkulator" };
  if (path === "/tryout-skd-cpns") return { name: "tryout" };
  if (path === FORMASI_BASE) return { name: "formasi-index" };
  const m = path.match(/^\/formasi-cpns-2026\/([a-z0-9]+)(?:\/([a-z0-9-]+))?$/);
  if (m) return m[2] ? { name: "formasi-prodi", jenjang: m[1], slug: m[2] } : { name: "formasi-jenjang", jenjang: m[1] };
  return { name: "not-found" };
}

export const prodiPath = (jenjang, slug) => `${FORMASI_BASE}/${jenjang}/${slug}`;
export const jenjangPath = (jenjang) => `${FORMASI_BASE}/${jenjang}`;
