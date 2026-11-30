import React from "react";
import { angka, gajiLabel, titleCase } from "../utils/formasi";
import { FORMASI_BASE, jenjangPath, prodiPath } from "./routes";

const APP = "https://app.gascpns.id";
const utm = (medium) => `utm_source=landing&utm_medium=${medium}&utm_campaign=formasi2026`;
const JENJANG_TOOL = { sma: "SMA", d3: "D3", d4: "S1", s1: "S1", s2: "S2", s3: "S3", profesi: "PROFESI" };

const tanggal = (iso, opts = { day: "numeric", month: "long", year: "numeric" }) =>
  iso ? new Date(String(iso).length === 10 ? `${iso}T00:00:00+07:00` : iso).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", ...opts }) : null;

const juta = (n) => (n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 });

export const Breadcrumb = ({ items }) => (
  <nav aria-label="Jejak halaman" className="pg-crumbs">
    <ol>
      {items.map((it, i) => (
        <li key={it.href || it.label}>
          {i < items.length - 1 ? <a href={it.href}>{it.label}</a> : <span aria-current="page">{it.label}</span>}
        </li>
      ))}
    </ol>
  </nav>
);

const SeleksiNote = ({ seleksi, dataPer }) => (
  <p className="pg-status">
    {seleksi?.status === "buka" ? (
      <>
        Pendaftaran {seleksi.nama} dibuka di <strong>sscasn.bkn.go.id</strong> sampai <strong>{tanggal(seleksi.tutup)}</strong>.
      </>
    ) : seleksi?.status === "ditutup" ? (
      <>Pendaftaran {seleksi.nama} sudah ditutup. Data di bawah adalah formasi yang diumumkan selama masa pendaftaran.</>
    ) : (
      <>Cek jadwal pendaftaran di pengumuman resmi SSCASN.</>
    )}{" "}
    Data formasi per {tanggal(dataPer)}.
  </p>
);

const Source = () => (
  <p className="pg-source">
    Sumber: daftar formasi resmi{" "}
    <a href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noopener noreferrer">
      SSCASN BKN
    </a>
    . Pastikan rincian di SSCASN sebelum mendaftar. GASCPNS bukan situs resmi BKN.
  </p>
);

const TryoutBlock = ({ zona }) => (
  <section className="pg-block pg-cta" aria-labelledby="pg-tryout">
    <h2 id="pg-tryout">Setelah lolos administrasi, SKD yang menentukan</h2>
    <p>
      Peserta yang lolos ke SKB umumnya mengantongi skor SKD di atas {zona?.pusat || 425} untuk instansi pusat dan di atas{" "}
      {zona?.daerah || 395} untuk instansi daerah, menurut rekap skor peserta GASCPNS. Ukur jarak skormu sekarang.
    </p>
    <div className="pg-cta-links">
      <a className="btn btn-gold" href="/tryout-skd-cpns">
        Coba tryout SKD
      </a>
      <a className="btn btn-white" href="/kalkulator-skor-skd">
        Hitung skor SKD
      </a>
    </div>
  </section>
);

export const FormasiProdiPage = ({ page }) => {
  if (!page?.prodi) return <MissingData />;
  const { prodi: p, seleksi, data_per: dataPer, zona, jenjang_label: jenjangLabel } = page;
  const nama = titleCase(p.kode);
  const toolHref = `/?${new URLSearchParams({ jenjang: JENJANG_TOOL[p.jenjang], pendidikan: p.kode })}#cek-formasi`;
  const appHref = `${APP}/register?${new URLSearchParams({ next: `/member/formasi?pendidikan=${p.kode}` })}&${utm("seo_prodi")}`;
  const top = p.per_instansi[0];

  return (
    <article className="wrap pg">
      <Breadcrumb
        items={[
          { href: "/", label: "Beranda" },
          { href: FORMASI_BASE, label: "Formasi CPNS 2026" },
          { href: jenjangPath(p.jenjang), label: jenjangLabel },
          { label: nama },
        ]}
      />
      <h1 className="pg-title">
        Formasi CPNS 2026 untuk {nama}: <span className="mark">{angka(p.kursi)} kursi</span>
      </h1>
      <p className="pg-lead">
        Ijazah {nama} diterima di {angka(p.formasi)} formasi CPNS 2026 dari {angka(p.instansi)} instansi
        {top ? `, paling banyak di ${top.instansi} (${angka(top.kursi)} kursi)` : ""}.
        {p.gaji && ` Penghasilan yang dicantumkan Rp${juta(p.gaji[0])} sampai ${juta(p.gaji[1])} juta per bulan.`}
        {p.usia_max &&
          (p.usia_max[0] === p.usia_max[1]
            ? ` Batas usia pelamar ${p.usia_max[1]} tahun.`
            : ` Batas usia pelamar berbeda per formasi, dari maksimal ${p.usia_max[0]} sampai ${p.usia_max[1]} tahun.`)}
      </p>
      <SeleksiNote seleksi={seleksi} dataPer={dataPer} />

      <div className="pg-actions">
        <a className="btn btn-blue" href={toolHref}>
          Cocokkan dengan usia dan provinsimu
        </a>
        <a className="btn btn-white" href={appHref}>
          Simpan dan dapat kabar formasi baru
        </a>
      </div>

      <section className="pg-block" aria-labelledby="pg-instansi">
        <h2 id="pg-instansi">Kursi per instansi</h2>
        <ul className="pg-bars">
          {p.per_instansi.map((r) => (
            <li key={r.instansi}>
              <span className="pg-bar-top">
                <span>
                  {r.instansi} <small>{r.jenis === "daerah" ? "daerah" : "pusat"}, {angka(r.formasi)} formasi</small>
                </span>
                <span className="num">{angka(r.kursi)}</span>
              </span>
              <span className="fm-bar" aria-hidden="true">
                <span style={{ width: `${Math.max(2, (r.kursi / p.per_instansi[0].kursi) * 100)}%` }} />
              </span>
            </li>
          ))}
        </ul>
        {p.instansi > p.per_instansi.length && (
          <p className="pg-note">Ditambah {angka(p.instansi - p.per_instansi.length)} instansi lain dengan kursi lebih sedikit.</p>
        )}
      </section>

      {p.per_provinsi.length > 0 && (
        <section className="pg-block" aria-labelledby="pg-provinsi">
          <h2 id="pg-provinsi">Penempatan yang menyebut provinsi</h2>
          <ul className="pg-chips">
            {p.per_provinsi.map((r) => (
              <li key={r.provinsi}>
                {r.provinsi} <span className="num">{angka(r.kursi)}</span>
              </li>
            ))}
          </ul>
          {p.tanpa_provinsi_kursi > 0 && (
            <p className="pg-note">
              {angka(p.tanpa_provinsi_kursi)} kursi lainnya ada di unit pusat yang penempatannya ditentukan instansi setelah
              seleksi.
            </p>
          )}
        </section>
      )}

      <section className="pg-block" aria-labelledby="pg-tabel">
        <h2 id="pg-tabel">
          {p.formasi > p.rows.length ? `${p.rows.length} formasi dengan kursi terbanyak` : `Semua ${p.formasi} formasi`}
        </h2>
        <div className="pg-table-wrap">
          <table className="pg-table">
            <thead>
              <tr>
                <th scope="col">Jabatan dan instansi</th>
                <th scope="col">Kursi</th>
                <th scope="col">Penempatan</th>
                <th scope="col">Penghasilan per bulan</th>
                <th scope="col">Batas usia</th>
              </tr>
            </thead>
            <tbody>
              {p.rows.map((r) => (
                <tr key={r.id}>
                  <td data-label="Jabatan">
                    <strong>{titleCase(r.jabatan)}</strong>
                    <span className="pg-sub">{r.instansi}</span>
                    {r.jalur !== "UMUM" && <span className="fm-tag fm-tag-jalur">Jalur {r.jalur.toLowerCase()}</span>}
                  </td>
                  <td data-label="Kursi" className="num">
                    {angka(r.kursi)}
                  </td>
                  <td data-label="Penempatan">{r.penempatan || (r.unit ? titleCase(r.unit) : "Ditentukan instansi")}</td>
                  <td data-label="Penghasilan">{gajiLabel(r.gaji) || "Tidak dicantumkan"}</td>
                  <td data-label="Batas usia">{r.usia ? `${r.usia[0]} sampai ${r.usia[1]} tahun` : "Tidak dicantumkan"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {p.formasi > p.rows.length && (
          <p className="pg-note">
            Menampilkan {p.rows.length} dari {angka(p.formasi)} formasi.{" "}
            <a href={appHref}>Buka daftar lengkapnya di akun GASCPNS gratis</a>, lengkap dengan filter provinsi, usia, dan
            pengingat formasi baru.
          </p>
        )}
        {p.semua_jurusan.formasi > 0 && (
          <p className="pg-note">
            Ditambah {angka(p.semua_jurusan.formasi)} formasi ({angka(p.semua_jurusan.kursi)} kursi) yang menerima semua
            jurusan {jenjangLabel}.
          </p>
        )}
      </section>

      {p.dokumen.length > 0 && (
        <section className="pg-block" aria-labelledby="pg-dokumen">
          <h2 id="pg-dokumen">Dokumen yang paling sering diminta</h2>
          <ol className="pg-docs">
            {p.dokumen.map((d) => (
              <li key={d.nama}>
                {d.nama}{" "}
                <span className="pg-sub">
                  Diminta di {d.formasi === p.formasi ? "semua" : angka(d.formasi)} formasi
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="pg-block" aria-labelledby="pg-nama">
        <h2 id="pg-nama">Nama prodi harus sama persis dengan ijazah</h2>
        <p>
          SSCASN mencocokkan nama program studi apa adanya. Formasi yang meminta {nama} belum tentu menerima prodi yang
          namanya mirip. Cek tulisan di ijazahmu, lalu buka halaman prodi yang sesuai.
        </p>
        {p.terkait.length > 0 && (
          <>
            <h3 className="pg-h3">Prodi lain yang sering diterima di formasi yang sama</h3>
            <ul className="pg-links">
              {p.terkait.map((t) => (
                <li key={t.slug}>
                  <a href={prodiPath(p.jenjang, t.slug)}>Formasi CPNS 2026 {titleCase(t.kode)}</a>{" "}
                  <span className="pg-sub">{angka(t.kursi)} kursi</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <TryoutBlock zona={zona} />
      <Source />
    </article>
  );
};

export const FormasiJenjangPage = ({ page }) => {
  if (!page?.jenjang) return <MissingData />;
  const { jenjang: j, prodi, kecil, seleksi, data_per: dataPer, zona } = page;
  return (
    <article className="wrap pg">
      <Breadcrumb items={[{ href: "/", label: "Beranda" }, { href: FORMASI_BASE, label: "Formasi CPNS 2026" }, { label: j.label }]} />
      <h1 className="pg-title">
        Formasi CPNS 2026 untuk lulusan {j.label}: <span className="mark">{angka(j.kursi)} kursi</span>
      </h1>
      <p className="pg-lead">
        {angka(j.formasi)} formasi menerima lulusan {j.label}, tersebar di {angka(prodi.length + kecil.length)} nama program
        studi. Pilih prodi yang sama persis dengan ijazahmu untuk melihat instansi, jabatan, gaji, dan batas usianya.
      </p>
      <SeleksiNote seleksi={seleksi} dataPer={dataPer} />

      <section className="pg-block" aria-labelledby="pg-prodi">
        <h2 id="pg-prodi">Prodi dengan kursi terbanyak</h2>
        <ul className="pg-grid-links">
          {prodi.map((p) => (
            <li key={p.slug}>
              <a href={prodiPath(j.slug, p.slug)}>
                <span>{titleCase(p.kode)}</span>
                <span className="pg-sub">
                  {angka(p.kursi)} kursi, {angka(p.formasi)} formasi
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {kecil.length > 0 && (
        <section className="pg-block" aria-labelledby="pg-kecil">
          <h2 id="pg-kecil">Prodi dengan 1 atau 2 formasi</h2>
          <p className="pg-note">Formasinya bisa dicek lewat pencarian di beranda.</p>
          <ul className="pg-chips">
            {kecil.map((p) => (
              <li key={p.kode}>
                {titleCase(p.kode)} <span className="num">{angka(p.kursi)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {j.semua_jurusan.formasi > 0 && (
        <p className="pg-note">
          {angka(j.semua_jurusan.formasi)} formasi ({angka(j.semua_jurusan.kursi)} kursi) menerima semua jurusan {j.label}.
        </p>
      )}

      <TryoutBlock zona={zona} />
      <Source />
    </article>
  );
};

export const FormasiIndexPage = ({ page }) => {
  if (!page?.jenjang) return <MissingData />;
  const { jenjang, top, seleksi, data_per: dataPer, zona } = page;
  const totalKursi = jenjang.reduce((n, j) => n + j.kursi, 0);
  return (
    <article className="wrap pg">
      <Breadcrumb items={[{ href: "/", label: "Beranda" }, { label: "Formasi CPNS 2026" }]} />
      <h1 className="pg-title">Formasi CPNS 2026 per jurusan</h1>
      <p className="pg-lead">
        Daftar formasi CPNS 2026 yang sudah diumumkan instansi di SSCASN, dikelompokkan per jenjang dan program studi. Tiap
        halaman prodi memuat instansi, jabatan, jumlah kursi, penempatan, gaji, batas usia, dan dokumen yang diminta.
      </p>
      <SeleksiNote seleksi={seleksi} dataPer={dataPer} />
      <p className="pg-note">
        Sebuah formasi sering menerima beberapa jenjang sekaligus, jadi jumlah kursi per jenjang ({angka(totalKursi)} bila
        dijumlahkan) bisa lebih besar dari total kursi yang sebenarnya.
      </p>

      {jenjang
        .filter((j) => j.prodi > 0)
        .map((j) => (
          <section className="pg-block" key={j.slug} aria-labelledby={`pg-j-${j.slug}`}>
            <h2 id={`pg-j-${j.slug}`}>
              <a href={jenjangPath(j.slug)}>Lulusan {j.label}</a>{" "}
              <span className="pg-sub">
                {angka(j.kursi)} kursi, {angka(j.prodi)} prodi
              </span>
            </h2>
            <ul className="pg-grid-links">
              {(top[j.slug] || []).map((p) => (
                <li key={p.slug}>
                  <a href={prodiPath(j.slug, p.slug)}>
                    <span>{titleCase(p.kode)}</span>
                    <span className="pg-sub">{angka(p.kursi)} kursi</span>
                  </a>
                </li>
              ))}
            </ul>
            <p>
              <a href={jenjangPath(j.slug)}>Lihat semua {angka(j.prodi)} prodi {j.label}</a>
            </p>
          </section>
        ))}

      <TryoutBlock zona={zona} />
      <Source />
    </article>
  );
};

const MissingData = () => (
  <article className="wrap pg">
    <h1 className="pg-title">Data formasi belum tersedia</h1>
    <p className="pg-lead">
      Halaman ini dibuat dari data formasi saat situs dibangun. Sementara itu, cek formasi untuk ijazahmu lewat{" "}
      <a href="/#cek-formasi">pencarian di beranda</a>.
    </p>
  </article>
);
