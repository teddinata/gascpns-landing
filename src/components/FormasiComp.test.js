import React from "react";
import "@testing-library/jest-dom";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FormasiComp from "./FormasiComp";

const info = {
  seleksi: [{ nama: "Seleksi CASN Nasional 2026", status: "buka", tutup: "2026-12-21", catatan: "Pendaftaran CPNS 2026.", formasi: 6048, kursi: 87032, instansi: 12 }],
  dicek: new Date().toISOString(),
  provinsi: ["Jawa Barat", "Jawa Tengah"],
};
const prodi = [{ kode: "S-1 SISTEM INFORMASI", formasi: 988, kursi: 3242 }];
const cocok = {
  ringkasan: { formasi: 4, kursi: 640, instansi: 2, gaji: [7661700, 8295700], per_instansi: [{ instansi: "Mahkamah Agung RI", kursi: 632 }, { instansi: "Badan Gizi Nasional", kursi: 8 }], kursi_di_provinsi: null },
  items: [
    { id: "f1", instansi: "Mahkamah Agung RI", jenis_instansi: "pusat", jabatan: "PENATA KELOLA SISTEM DAN TEKNOLOGI INFORMASI", pengadaan: "CPNS", jalur: "UMUM", kursi: 632, usia: [18, 35], gaji: [7661700, 8295700], unit: "PSTI - MAHKAMAH AGUNG RI", provinsi: null, provinsi_pasti: false, butuh_str: false, terbuka_disabilitas: false, pendidikan: ["S-1 SISTEM INFORMASI", "S-1 KOMPUTER"], cocok: ["S-1 SISTEM INFORMASI"], url: "https://sscasn.bkn.go.id/daftar-formasi/" },
  ],
  terkunci: true,
};

const reply = (data) => Promise.resolve({ ok: true, json: () => Promise.resolve({ data }) });

beforeEach(() => {
  global.fetch = jest.fn((url) => {
    if (url.includes("/formasi/info")) return reply(info);
    if (url.includes("/formasi/pendidikan")) return reply(prodi);
    if (url.includes("/formasi/cocok")) return reply(cocok);
    return Promise.reject(new Error("unexpected " + url));
  });
});

test("idle state shows the open selection, then picking a prodi shows matches and the locked rest", async () => {
  render(<FormasiComp />);
  expect(await screen.findByText("Seleksi CASN Nasional 2026")).toBeInTheDocument();

  userEvent.click(await screen.findByRole("button", { name: /S-1 Sistem Informasi/ }));

  expect(await screen.findByText("Penata Kelola Sistem dan Teknologi Informasi")).toBeInTheDocument();
  expect(screen.getByText(/Masih ada/)).toHaveTextContent("Masih ada 3 formasi lagi");
  const unlock = screen.getByRole("link", { name: /Daftar gratis, buka 4 formasi/ });
  expect(unlock.getAttribute("href")).toContain("next=%2Fmember%2Fformasi%3Fpendidikan%3DS-1%2BSISTEM%2BINFORMASI");
  await waitFor(() => expect(global.fetch).toHaveBeenCalledWith(expect.stringContaining("pendidikan=S-1+SISTEM+INFORMASI")));
});

test("a failed match request offers a retry", async () => {
  global.fetch = jest.fn((url) => (url.includes("/formasi/cocok") ? Promise.resolve({ ok: false, status: 500 }) : url.includes("/formasi/info") ? reply(info) : reply(prodi)));
  render(<FormasiComp />);
  userEvent.click(await screen.findByRole("button", { name: /S-1 Sistem Informasi/ }));
  expect(await screen.findByRole("button", { name: "Muat ulang hasil" })).toBeInTheDocument();
});
