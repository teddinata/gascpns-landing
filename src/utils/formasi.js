export const API = process.env.REACT_APP_API_BASE || "https://api.gascpns.id/api/v1";
export const APP = "https://app.gascpns.id";

export const JENJANG = [
  { key: "SMA", label: "SMA/SMK" },
  { key: "D3", label: "D3" },
  { key: "S1", label: "D4/S1" },
  { key: "S2", label: "S2" },
  { key: "S3", label: "S3" },
  { key: "PROFESI", label: "Profesi" },
];

export const JALUR = [
  { key: "cumlaude", label: "Lulusan cum laude" },
  { key: "disabilitas", label: "Penyandang disabilitas" },
  { key: "papua", label: "Putra/putri Papua" },
];

// Completed years on `today`; the birthdate itself never leaves the browser.
export function ageOn(birthdate, today = new Date()) {
  if (!birthdate) return null;
  const b = new Date(`${birthdate}T00:00:00`);
  if (Number.isNaN(b.getTime())) return null;
  let age = today.getFullYear() - b.getFullYear();
  const m = today.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < b.getDate())) age -= 1;
  return age >= 10 && age <= 80 ? age : null;
}

export const rupiahJuta = (n) =>
  (n / 1e6).toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const gajiLabel = (gaji) => {
  if (!gaji) return null;
  const [min, max] = gaji;
  return min === max ? `Rp${rupiahJuta(min)} jt` : `Rp${rupiahJuta(min)} sampai ${rupiahJuta(max)} jt`;
};

export const angka = (n) => Number(n || 0).toLocaleString("id-ID");

export function cocokQuery({ pendidikan, usia, provinsi, instansi, jalur }) {
  const q = new URLSearchParams({ pendidikan });
  if (usia) q.set("usia", String(usia));
  if (provinsi) q.set("provinsi", provinsi);
  if (instansi && instansi !== "semua") q.set("instansi", instansi);
  (jalur || []).forEach((j) => q.append("jalur[]", j));
  return q.toString();
}

export function sinceLabel(iso, now = Date.now()) {
  if (!iso) return null;
  const min = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (min < 2) return "baru saja";
  if (min < 60) return `${min} menit lalu`;
  if (min < 1440) return `${Math.round(min / 60)} jam lalu`;
  return `${Math.round(min / 1440)} hari lalu`;
}

// SSCASN writes some jabatan in capitals ("PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI"); show them in title case.
const SMALL = new Set(["dan", "atau", "di", "ke", "dari", "untuk", "pada", "yang", "dengan", "serta"]);
const KEEP = new Set(["RI", "DKI", "TIK", "UPT", "UPTD", "KPPG", "BPKP", "BPK", "PTP", "PSTI", "CHU", "CHG", "PTK", "SD", "SMP", "SMA", "SMK", "TU", "IT"]);

export const titleCase = (s) => {
  const text = String(s || "");
  if (text !== text.toUpperCase()) return text;
  return text
    .split(/(\s+)/)
    .map((w, i) => {
      if (/^\s+$/.test(w)) return w;
      if (KEEP.has(w) || /^(D|S)-(I{1,3}|IV|[1-3])$/.test(w)) return w;
      const lower = w.toLowerCase();
      if (i > 0 && SMALL.has(lower)) return lower;
      return lower.replace(/(^|[-/(])([a-z])/g, (m, p, c) => p + c.toUpperCase());
    })
    .join("");
};
