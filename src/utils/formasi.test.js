import { ageOn, cocokQuery, gajiLabel, titleCase } from "./formasi";

test("age counts completed years only", () => {
  const today = new Date("2026-11-28T10:00:00");
  expect(ageOn("1998-11-28", today)).toBe(28);
  expect(ageOn("1998-11-29", today)).toBe(27);
  expect(ageOn("", today)).toBeNull();
  expect(ageOn("2024-01-01", today)).toBeNull();
});

test("capitalised SSCASN names read in title case, degree codes stay intact", () => {
  expect(titleCase("PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI")).toBe("Penata Kelola Sistem dan Teknologi Informasi");
  expect(titleCase("D-IV AKUNTANSI SEKTOR PUBLIK")).toBe("D-IV Akuntansi Sektor Publik");
  expect(titleCase("PSTI - MAHKAMAH AGUNG RI")).toBe("PSTI - Mahkamah Agung RI");
  expect(titleCase("Sandiman Ahli Pertama")).toBe("Sandiman Ahli Pertama");
});

test("query carries only the filters that are set", () => {
  expect(cocokQuery({ pendidikan: "S-1 HUKUM", instansi: "semua", jalur: [] })).toBe("pendidikan=S-1+HUKUM");
  expect(cocokQuery({ pendidikan: "S-1 HUKUM", usia: 28, provinsi: "Jawa Barat", instansi: "daerah", jalur: ["cumlaude"] })).toBe(
    "pendidikan=S-1+HUKUM&usia=28&provinsi=Jawa+Barat&instansi=daerah&jalur%5B%5D=cumlaude"
  );
});

test("salary label", () => {
  expect(gajiLabel([7661700, 8295700])).toBe("Rp7,7 sampai 8,3 jt");
  expect(gajiLabel(null)).toBeNull();
});
