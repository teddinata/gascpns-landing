import React from "react";
import ScoreCalculatorComp from "../components/ScoreCalculatorComp";
import CatPreviewHookComp from "../components/CatPreviewHookComp";
import FreeTryoutComp from "../components/FreeTryoutComp";
import TryoutComp from "../components/TryoutComp";
import { SUBTESTS, SKD_MAX } from "../utils/skd";
import { Breadcrumb } from "./FormasiPages";
import { FORMASI_BASE } from "./routes";

const FormatTable = () => (
  <div className="pg-table-wrap">
    <table className="pg-table pg-table-fixed">
      <thead>
        <tr>
          <th scope="col">Subtes</th>
          <th scope="col">Soal</th>
          <th scope="col">Nilai maksimal</th>
          <th scope="col">Ambang batas</th>
        </tr>
      </thead>
      <tbody>
        {SUBTESTS.map((s) => (
          <tr key={s.key}>
            <td data-label="Subtes">
              <strong>{s.key.toUpperCase()}</strong>
              <span className="pg-sub">{s.name}</span>
            </td>
            <td data-label="Soal" className="num">
              {s.questions}
            </td>
            <td data-label="Nilai maksimal" className="num">
              {s.max}
            </td>
            <td data-label="Ambang batas" className="num">
              {s.min}
            </td>
          </tr>
        ))}
        <tr>
          <td data-label="Subtes">
            <strong>Total</strong>
          </td>
          <td data-label="Soal" className="num">
            110
          </td>
          <td data-label="Nilai maksimal" className="num">
            {SKD_MAX}
          </td>
          <td data-label="Ambang batas">Lolos di ketiga subtes</td>
        </tr>
      </tbody>
    </table>
  </div>
);

export const KalkulatorPage = () => (
  <>
    <article className="wrap pg pg-tight">
      <Breadcrumb items={[{ href: "/", label: "Beranda" }, { label: "Kalkulator skor SKD" }]} />
      <h1 className="pg-title">Kalkulator skor SKD CPNS</h1>
      <p className="pg-lead">
        Masukkan skor TWK, TIU, dan TKP dari tryout terakhirmu. Kalkulator mengecek ambang batas tiap subtes, menjumlahkan
        totalnya, lalu menunjukkan berapa poin lagi menuju zona aman instansi incaranmu.
      </p>
    </article>
    <ScoreCalculatorComp />
    <article className="wrap pg">
      <section className="pg-block" aria-labelledby="pg-cara">
        <h2 id="pg-cara">Cara skor SKD dihitung</h2>
        <p>
          SKD CAT BKN terdiri dari 110 soal yang dikerjakan dalam 100 menit. Soal TWK dan TIU bernilai 5 untuk jawaban benar
          dan 0 untuk jawaban salah. Setiap pilihan jawaban TKP bernilai 1 sampai 5, jadi tidak ada jawaban TKP yang bernilai
          nol. Skor maksimal SKD adalah {SKD_MAX}.
        </p>
        <FormatTable />
        <p className="pg-note">
          Ambang batas 65, 80, dan 166 berasal dari seleksi CPNS terakhir. Ambang batas seleksi berikutnya mengikuti
          keputusan resmi KemenPANRB.
        </p>
      </section>
      <section className="pg-block" aria-labelledby="pg-zona">
        <h2 id="pg-zona">Lolos ambang batas belum tentu lolos ke SKB</h2>
        <p>
          Satu subtes di bawah ambang batas berarti gugur, berapa pun totalnya. Peserta yang lolos ambang batas lalu
          diperingkat, dan hanya peringkat teratas (umumnya maksimal tiga kali jumlah formasi) yang lanjut ke SKB. Dari rekap
          skor peserta GASCPNS yang lolos ke SKB, zona aman total SKD sekitar 425 untuk instansi pusat, 395 untuk pemerintah
          daerah, serta 405 untuk formasi teknis, kesehatan, dan guru. Angka ini rekap GASCPNS, bukan angka resmi BKN.
        </p>
      </section>
      <section className="pg-block" aria-labelledby="pg-lanjut">
        <h2 id="pg-lanjut">Langkah berikutnya</h2>
        <ul className="pg-links">
          <li>
            <a href="/tryout-skd-cpns">Kerjakan tryout SKD CPNS</a> untuk mendapat skor yang bisa dimasukkan ke kalkulator.
          </li>
          <li>
            <a href={FORMASI_BASE}>Lihat formasi CPNS 2026 per jurusan</a> untuk tahu instansi mana yang menerima ijazahmu.
          </li>
        </ul>
      </section>
    </article>
  </>
);

export const TryoutSkdPage = () => (
  <>
    <article className="wrap pg pg-tight">
      <Breadcrumb items={[{ href: "/", label: "Beranda" }, { label: "Tryout SKD CPNS" }]} />
      <h1 className="pg-title">
        Tryout SKD CPNS: simulasi CAT BKN <span className="mark">110 soal</span>
      </h1>
      <p className="pg-lead">
        Tryout GASCPNS mengikuti format CAT SKD BKN: 110 soal TWK, TIU, dan TKP dalam 100 menit, dinilai otomatis dengan bobot
        SKD dan dilengkapi pembahasan setiap soal. Coba 3 soal dulu di halaman ini, tanpa daftar.
      </p>
      <section className="pg-block" aria-labelledby="pg-format">
        <h2 id="pg-format">Format SKD CAT BKN</h2>
        <FormatTable />
        <p>
          Waktu 100 menit untuk 110 soal berarti rata-rata sekitar 54 detik per soal. Kecepatan inilah yang paling sering
          menjatuhkan skor, jadi latihan dengan timer sama pentingnya dengan menguasai materi.
        </p>
      </section>
    </article>
    <CatPreviewHookComp />
    <FreeTryoutComp />
    <TryoutComp />
    <article className="wrap pg">
      <section className="pg-block" aria-labelledby="pg-lanjut-tryout">
        <h2 id="pg-lanjut-tryout">Setelah tryout</h2>
        <ul className="pg-links">
          <li>
            <a href="/kalkulator-skor-skd">Hitung jarak skormu ke zona aman instansi</a> dengan kalkulator skor SKD.
          </li>
          <li>
            <a href={FORMASI_BASE}>Cek formasi CPNS 2026 yang menerima ijazahmu</a>, lengkap dengan jumlah kursi dan gaji.
          </li>
        </ul>
      </section>
    </article>
  </>
);

export const NotFoundPage = () => (
  <article className="wrap pg">
    <h1 className="pg-title">Halaman tidak ditemukan</h1>
    <p className="pg-lead">
      Alamat ini tidak ada di GASCPNS. Mulai dari <a href="/">beranda</a>, <a href="/tryout-skd-cpns">tryout SKD</a>, atau{" "}
      <a href={FORMASI_BASE}>formasi CPNS 2026 per jurusan</a>.
    </p>
  </article>
);
