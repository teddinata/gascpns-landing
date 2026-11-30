import React from "react";
import { renderToString } from "react-dom/server";
import { matchRoute } from "./routes";
import App from "../App";

// React separates adjacent text nodes with <!-- --> in server output.
const html = (el) => renderToString(el).replace(/<!-- -->/g, "");

test("public paths map to their pages and anything else is not found", () => {
  expect(matchRoute("/")).toEqual({ name: "home" });
  expect(matchRoute("/formasi-cpns-2026/")).toEqual({ name: "formasi-index" });
  expect(matchRoute("/formasi-cpns-2026/s1")).toEqual({ name: "formasi-jenjang", jenjang: "s1" });
  expect(matchRoute("/formasi-cpns-2026/s1/hukum")).toEqual({ name: "formasi-prodi", jenjang: "s1", slug: "hukum" });
  expect(matchRoute("/kalkulator-skor-skd")).toEqual({ name: "kalkulator" });
  expect(matchRoute("/sitemap-palsu")).toEqual({ name: "not-found" });
});

const prodi = {
  kode: "S-1 HUKUM",
  jenjang: "s1",
  slug: "hukum",
  formasi: 60,
  kursi: 1200,
  instansi: 2,
  gaji: [7000000, 9000000],
  usia_max: [35, 35],
  per_instansi: [{ instansi: "Mahkamah Agung RI", jenis: "pusat", formasi: 40, kursi: 900 }],
  per_provinsi: [{ provinsi: "DKI Jakarta", kursi: 50 }],
  tanpa_provinsi_kursi: 1150,
  dokumen: [{ nama: "Ijazah asli", formasi: 60 }],
  semua_jurusan: { formasi: 0, kursi: 0 },
  rows: [{ id: "a", instansi: "Mahkamah Agung RI", jabatan: "ANALIS PERKARA PERADILAN", jalur: "UMUM", kursi: 842, penempatan: null, unit: "CHU - MAHKAMAH AGUNG RI", gaji: [7700000, 8300000], usia: [18, 35] }],
  terkait: [{ kode: "S-1 ILMU HUKUM", slug: "ilmu-hukum", kursi: 1100 }],
};

test("a prodi page renders its heading, table and related links on the server", () => {
  const out = html(
    <App url="/formasi-cpns-2026/s1/hukum" page={{ prodi, jenjang_label: "S-1", seleksi: { nama: "Seleksi CASN Nasional 2026", status: "buka", tutup: "2026-12-21" }, data_per: "2026-11-30T10:00:00+07:00", zona: { pusat: 425, daerah: 395 } }} />
  );
  expect(out).toMatch(/<h1[^>]*>Formasi CPNS 2026 untuk S-1 Hukum/);
  expect(out).toContain("Analis Perkara Peradilan");
  expect(out).toContain('href="/formasi-cpns-2026/s1/ilmu-hukum"');
  expect(out).toContain("21 Desember 2026");
  expect(out).toContain("Menampilkan 1 dari 60 formasi");
});

test("a page without its data says so instead of rendering empty", () => {
  const out = html(<App url="/formasi-cpns-2026/s1/hukum" page={null} />);
  expect(out).toContain("Data formasi belum tersedia");
});
