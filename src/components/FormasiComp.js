import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import "../styles/formasi.css";
import FormasiPeta from "./FormasiPeta";
import { trackEvent } from "../utils/tracking";
import { readSessionHint } from "../utils/sessionHint";
import {
  API,
  APP,
  JENJANG,
  JALUR,
  ageOn,
  angka,
  cocokQuery,
  gajiLabel,
  titleCase,
} from "../utils/formasi";

const utm = "utm_source=landing&utm_medium=cek_formasi&utm_campaign=cpns2027";

const ExternalIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
    <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />
  </svg>
);

// Mono digits with the Indonesian thousands dot set in the text face, so "1.678" does not read as "1 . 678".
const Num = ({ v, as: Tag = "span" }) => (
  <Tag className="num">
    {angka(v)
      .split(".")
      .map((part, i) => (i ? [<span key={i} className="num-sep">.</span>, part] : part))}
  </Tag>
);

const StepBox = ({ n, done }) => (
  <span className={`fm-step-box ${done ? "is-done" : ""}`} aria-hidden="true">
    {n}
  </span>
);

function useDebounced(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

const readPrefill = () => {
  if (typeof window === "undefined") return {};
  const q = new URLSearchParams(window.location.search);
  const jenjang = JENJANG.some((j) => j.key === q.get("jenjang")) ? q.get("jenjang") : null;
  return { pendidikan: q.get("pendidikan") || "", jenjang, provinsi: q.get("provinsi") || "" };
};

const FormasiCard = ({ f }) => {
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailState, setDetailState] = useState("idle");
  const [allEdu, setAllEdu] = useState(false);

  const others = f.pendidikan.filter((p) => !f.cocok.includes(p));
  const shownOthers = allEdu ? others : others.slice(0, 3);

  const loadDetail = useCallback(() => {
    setDetailState("loading");
    fetch(`${API}/formasi/${encodeURIComponent(f.id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        setDetail(d.data);
        setDetailState("ok");
      })
      .catch(() => setDetailState("error"));
  }, [f.id]);

  const onToggle = (e) => {
    const isOpen = e.currentTarget.open;
    setOpen(isOpen);
    if (isOpen && !detail && detailState !== "loading") loadDetail();
  };


  return (
    <li className="fm-card">
      <div className="fm-card-head">
        <div className="fm-card-title">
          <h4>{titleCase(f.jabatan)}</h4>
          <p className="fm-card-instansi">{f.instansi}</p>
          {f.unit && f.unit !== f.instansi && <p className="fm-card-unit">{titleCase(f.unit)}</p>}
        </div>
        <p className="fm-kursi">
          <Num v={f.kursi} />
          <span>kursi</span>
        </p>
      </div>

      <ul className="fm-tags" aria-label="Keterangan formasi">
        <li className="fm-tag">{f.jenis_instansi === "daerah" ? "Daerah" : "Pusat"}</li>
        <li className="fm-tag">{f.pengadaan}</li>
        {f.baru && <li className="fm-tag fm-tag-new">Baru</li>}
        {f.jumlah_prodi > 0 && (
          <li className={`fm-tag ${f.jumlah_prodi <= 5 ? "fm-tag-khusus" : ""}`}>
            {f.jumlah_prodi <= 5 ? `Khusus ${f.jumlah_prodi} prodi` : `Terbuka untuk ${f.jumlah_prodi} prodi`}
          </li>
        )}
        {f.jalur !== "UMUM" && <li className="fm-tag fm-tag-jalur">Jalur {f.jalur.toLowerCase()}</li>}
        {f.butuh_str && <li className="fm-tag">Wajib STR</li>}
        {f.terbuka_disabilitas && <li className="fm-tag">Terbuka untuk disabilitas</li>}
      </ul>

      <dl className="fm-facts">
        <div>
          <dt>Penghasilan per bulan</dt>
          <dd>{gajiLabel(f.gaji) || "Tidak dicantumkan"}</dd>
        </div>
        <div>
          <dt>Batas usia</dt>
          <dd>{f.usia ? `${f.usia[0]} sampai ${f.usia[1]} tahun` : "Tidak dicantumkan"}</dd>
        </div>
        <div className="fm-facts-wide">
          <dt>Penempatan</dt>
          <dd>
            {f.provinsi || "Ditentukan instansi"}
            {f.provinsi && !f.provinsi_pasti && <span className="fm-facts-note">Dibaca dari nama unit kerja</span>}
          </dd>
        </div>
      </dl>

      <div className="fm-edu">
        <p className="fm-edu-label">Kualifikasi pendidikan</p>
        <ul>
          {f.cocok.map((p) => (
            <li key={p} className="fm-edu-chip is-match">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden="true">
                <polyline points="4 12 10 18 20 6" />
              </svg>
              {titleCase(p)}
              <span className="visually-hidden"> (sesuai ijazahmu)</span>
            </li>
          ))}
          {shownOthers.map((p) => (
            <li key={p} className="fm-edu-chip">
              {titleCase(p)}
            </li>
          ))}
        </ul>
        {others.length > 3 && (
          <button type="button" className="link-btn fm-more" aria-expanded={allEdu} onClick={() => setAllEdu((v) => !v)}>
            {allEdu ? "Ringkas" : `Lihat ${others.length - 3} prodi lain`}
          </button>
        )}
      </div>

      <details className="fm-detail" onToggle={onToggle}>
        <summary>Tugas jabatan dan dokumen yang diminta</summary>
        {open && detailState === "loading" && <p className="fm-muted">Memuat rincian dari salinan SSCASN...</p>}
        {open && detailState === "error" && (
          <p className="fm-muted">
            Rincian belum bisa dimuat.{" "}
            <button type="button" className="link-btn" onClick={loadDetail}>
              Coba lagi
            </button>
          </p>
        )}
        {detail && (
          <div className="fm-detail-body">
            {detail.tugas && (
              <>
                <h5>Tugas</h5>
                <p>{detail.tugas}</p>
              </>
            )}
            {detail.persyaratan?.length > 0 && (
              <>
                <h5>Dokumen ({detail.persyaratan.length})</h5>
                <ol className="fm-docs">
                  {detail.persyaratan.map((p, i) => (
                    <li key={i}>
                      {p.nama.replace(/<[^>]+>/g, "")}
                      {!p.wajib && <span className="fm-doc-opt"> Opsional</span>}
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        )}
      </details>

      <a className="fm-sscasn" href={f.url} target="_blank" rel="noopener noreferrer">
        Cek di SSCASN <ExternalIcon />
        <span className="visually-hidden"> (membuka tab baru)</span>
      </a>
    </li>
  );
};

const FormasiComp = () => {
  const ids = useId();
  const prefill = useMemo(readPrefill, []);
  const [info, setInfo] = useState(null);
  const [infoFailed, setInfoFailed] = useState(false);
  const [jenjang, setJenjang] = useState(prefill.jenjang || "S1");
  const [query, setQuery] = useState("");
  const [suggest, setSuggest] = useState({ state: "idle", items: [] });
  const [prodi, setProdi] = useState(prefill.pendidikan);
  const [lahir, setLahir] = useState("");
  const [provinsi, setProvinsi] = useState(prefill.provinsi);
  const [instansi, setInstansi] = useState("semua");
  const [jalur, setJalur] = useState([]);
  const [result, setResult] = useState({ state: "idle", data: null });
  const [peta, setPeta] = useState(null);
  const [signedIn, setSignedIn] = useState(false);
  const [copied, setCopied] = useState(false);
  const resultRef = useRef(null);
  const reqId = useRef(0);

  const usia = ageOn(lahir);
  const debouncedQuery = useDebounced(query, 250);

  useEffect(() => {
    setSignedIn(Boolean(readSessionHint()));
    fetch(`${API}/formasi/info`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => setInfo(d.data))
      .catch(() => setInfoFailed(true));
  }, []);

  useEffect(() => {
    if (prodi) return undefined;
    let active = true;
    setSuggest((s) => ({ ...s, state: "loading" }));
    const q = new URLSearchParams({ jenjang, q: debouncedQuery.trim() });
    fetch(`${API}/formasi/pendidikan?${q}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => active && setSuggest({ state: "ok", items: d.data || [] }))
      .catch(() => active && setSuggest({ state: "error", items: [] }));
    return () => {
      active = false;
    };
  }, [jenjang, debouncedQuery, prodi]);

  const search = useCallback(() => {
    if (!prodi) return;
    const id = ++reqId.current;
    setResult((r) => ({ state: "loading", data: r.data }));
    fetch(`${API}/formasi/cocok?${cocokQuery({ pendidikan: prodi, usia, provinsi, instansi, jalur })}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => {
        if (id !== reqId.current) return;
        setResult({ state: "ok", data: d.data });
        trackEvent("formasi_search", {
          jenjang,
          pendidikan: prodi,
          provinsi: provinsi || "semua",
          instansi,
          hasil_formasi: d.data.ringkasan.formasi,
        });
      })
      .catch(() => id === reqId.current && setResult({ state: "error", data: null }));
  }, [prodi, usia, provinsi, instansi, jalur, jenjang]);

  useEffect(() => {
    search();
  }, [search]);

  useEffect(() => {
    if (!prodi) return undefined;
    let active = true;
    fetch(`${API}/formasi/peta?${cocokQuery({ pendidikan: prodi, usia, instansi, jalur })}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => active && setPeta(d.data))
      .catch(() => active && setPeta(null));
    return () => {
      active = false;
    };
  }, [prodi, usia, instansi, jalur]);

  const openSeleksi = info?.seleksi?.find((s) => s.status === "buka");
  const r = result.data?.ringkasan;
  const items = result.data?.items || [];
  const sisa = r ? Math.max(0, r.formasi - items.length) : 0;
  // With a province chosen the server lists its formasi first; say so instead of implying one kursi ranking.
  const inProv = provinsi ? items.filter((f) => f.provinsi === provinsi) : [];
  const elsewhere = provinsi ? items.filter((f) => f.provinsi !== provinsi) : [];
  const groups = provinsi
    ? [
        inProv.length && { key: "prov", title: `Di ${provinsi}`, items: inProv },
        elsewhere.length && { key: "pusat", title: "Penempatan ditentukan instansi", items: elsewhere },
      ].filter(Boolean)
    : [{ key: "all", title: sisa > 0 ? `${items.length} formasi dengan kursi terbanyak` : "Semua formasi yang cocok", items }];
  const filtersOn = Boolean(provinsi || instansi !== "semua" || jalur.length || usia);

  const appPath = `/member/formasi?${new URLSearchParams({ pendidikan: prodi, ...(provinsi ? { provinsi } : {}) })}`;
  const unlockHref = signedIn
    ? `${APP}${appPath}&${utm}`
    : `${APP}/register?${new URLSearchParams({ next: appPath })}&${utm}`;

  const shareUrl = `https://www.gascpns.id/?${new URLSearchParams({ jenjang, pendidikan: prodi })}#cek-formasi`;
  const shareText = r
    ? `${angka(r.formasi)} formasi CPNS 2026 (${angka(r.kursi)} kursi) menerima ijazah ${titleCase(prodi)}. Cek ijazahmu:`
    : "";

  const share = async () => {
    trackEvent("formasi_share", { pendidikan: prodi });
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText, url: shareUrl });
        return;
      } catch (e) {
        if (e?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`, "_blank", "noopener");
    }
  };

  const chooseJenjang = (key) => {
    setJenjang(key);
    setProdi("");
    setQuery("");
    setResult({ state: "idle", data: null });
  };

  const pickProdi = (kode) => {
    setProdi(kode);
    setQuery("");
  };

  const toggleJalur = (key) =>
    setJalur((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]));

  const resetFilters = () => {
    setProvinsi("");
    setInstansi("semua");
    setJalur([]);
    setLahir("");
  };

  return (
    <section id="cek-formasi" className="band band-white" aria-labelledby="fm-title">
      <div className="wrap">
        <div className="fm-head">
          <h2 id="fm-title" className="section-title">
            Ijazahmu diterima di formasi mana?
          </h2>
          <p className="section-lead">
            {openSeleksi ? (
              <>
                Pendaftaran CPNS 2026 di SSCASN buka sampai{" "}
                <strong>{new Date(`${openSeleksi.tutup}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long" })}</strong>.
                Pilih jurusan persis seperti tertulis di ijazah, lalu lihat formasi yang menerimanya, lengkap
                dengan gaji, batas usia, dan dokumen yang diminta.
              </>
            ) : (
              <>
                Pilih jurusan persis seperti tertulis di ijazah, lalu lihat formasi CASN yang menerimanya, lengkap
                dengan gaji, batas usia, dan dokumen yang diminta.
              </>
            )}
          </p>
        </div>

        <div className="fm-grid">
          <form className="fm-sheet" onSubmit={(e) => e.preventDefault()} aria-label="Profil pelamar">
            <fieldset className="fm-step">
              <legend className="fm-step-title">
                <StepBox n={1} done={Boolean(prodi)} /> Ijazah
              </legend>

              <div className="fm-seg" role="group" aria-label="Pendidikan terakhir">
                {JENJANG.map((j) => (
                  <button
                    key={j.key}
                    type="button"
                    aria-pressed={jenjang === j.key}
                    className={`fm-seg-btn ${jenjang === j.key ? "is-active" : ""}`}
                    onClick={() => chooseJenjang(j.key)}
                  >
                    {j.label}
                  </button>
                ))}
              </div>

              {prodi ? (
                <div className="fm-picked">
                  <div>
                    <p className="fm-picked-label">Jurusan di ijazah</p>
                    <p className="fm-picked-value">{titleCase(prodi)}</p>
                  </div>
                  <button type="button" className="btn btn-white btn-sm" onClick={() => setProdi("")}>
                    Ganti
                  </button>
                </div>
              ) : (
                <div className="fm-field">
                  <label htmlFor={`${ids}-prodi`}>Jurusan / program studi</label>
                  <input
                    id={`${ids}-prodi`}
                    type="search"
                    autoComplete="off"
                    placeholder="Ketik nama prodi, misalnya akuntansi"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-describedby={`${ids}-prodi-hint`}
                    aria-controls={`${ids}-prodi-list`}
                  />
                  <p id={`${ids}-prodi-hint`} className="fm-hint">
                    Formasi menerima nama prodi yang sama persis. "Akuntansi Manajerial" dan "Akuntansi" dihitung berbeda.
                  </p>
                  <div id={`${ids}-prodi-list`} className={`fm-suggest ${suggest.state === "loading" ? "is-loading" : ""}`} aria-live="polite" aria-busy={suggest.state === "loading"}>
                    {suggest.state === "loading" && suggest.items.length === 0 && <p className="fm-muted">Mencari prodi...</p>}
                    {suggest.state === "error" && <p className="fm-muted">Daftar prodi belum bisa dimuat. Periksa koneksi lalu ketik ulang.</p>}
                    {suggest.state === "ok" && suggest.items.length === 0 && (
                      <p className="fm-muted">
                        {debouncedQuery.trim()
                          ? `Belum ada formasi terbuka yang menerima prodi dengan kata "${debouncedQuery.trim()}" untuk jenjang ini.`
                          : "Belum ada formasi terbuka untuk jenjang ini."}
                      </p>
                    )}
                    {suggest.items.length > 0 && (
                      <>
                        <p className="fm-suggest-label">
                          {debouncedQuery.trim() ? "Pilih yang sama dengan ijazahmu" : "Prodi dengan kursi terbanyak"}
                        </p>
                        <ul>
                          {suggest.items.slice(0, 8).map((s) => (
                            <li key={s.kode}>
                              <button type="button" className="fm-suggest-btn" onClick={() => pickProdi(s.kode)}>
                                <span>{titleCase(s.kode)}</span>
                                <span className="fm-suggest-count">{angka(s.kursi)} kursi</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                </div>
              )}

              {prodi && r && (
                <a href="#fm-hasil" className="fm-jump">
                  Lihat {angka(r.formasi)} formasi yang cocok
                </a>
              )}
            </fieldset>

            <fieldset className="fm-step">
              <legend className="fm-step-title">
                <StepBox n={2} done={usia !== null} /> Usia
              </legend>
              <div className="fm-field">
                <label htmlFor={`${ids}-lahir`}>Tanggal lahir (opsional)</label>
                <input
                  id={`${ids}-lahir`}
                  type="date"
                  value={lahir}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setLahir(e.target.value)}
                  aria-describedby={`${ids}-lahir-hint`}
                />
                <p id={`${ids}-lahir-hint`} className="fm-hint">
                  {usia !== null
                    ? `Usiamu ${usia} tahun hari ini. Formasi yang batas usianya tidak memuatmu disembunyikan.`
                    : "Tanggal lahir tetap di HP-mu. Yang dipakai hanya usia, untuk mencocokkan batas usia formasi."}
                </p>
              </div>
            </fieldset>

            <fieldset className="fm-step">
              <legend className="fm-step-title">
                <StepBox n={3} done={Boolean(provinsi || instansi !== "semua" || jalur.length)} /> Penempatan
              </legend>
              <div className="fm-field">
                <label htmlFor={`${ids}-prov`}>Provinsi incaran</label>
                <select id={`${ids}-prov`} value={provinsi} onChange={(e) => setProvinsi(e.target.value)}>
                  <option value="">Semua provinsi</option>
                  {(info?.provinsi || []).map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div className="fm-field">
                <span className="fm-label" id={`${ids}-ins`}>
                  Instansi
                </span>
                <div className="fm-seg fm-seg-3" role="group" aria-labelledby={`${ids}-ins`}>
                  {[
                    ["semua", "Semua"],
                    ["pusat", "Pusat"],
                    ["daerah", "Daerah"],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                        aria-pressed={instansi === key}
                      className={`fm-seg-btn ${instansi === key ? "is-active" : ""}`}
                      onClick={() => setInstansi(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <fieldset className="fm-jalur">
                <legend className="fm-label">Jalur khusus (opsional)</legend>
                <div className="fm-checks">
                  {JALUR.map((j) => (
                    <label key={j.key} className={`fm-check ${jalur.includes(j.key) ? "is-active" : ""}`}>
                      <input type="checkbox" checked={jalur.includes(j.key)} onChange={() => toggleJalur(j.key)} />
                      {j.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </fieldset>
          </form>

          <div className="fm-result" id="fm-hasil" ref={resultRef} tabIndex={-1} aria-live="polite" aria-busy={result.state === "loading"}>
            {!prodi && (
              <div className="fm-idle">
                <h3 className="fm-result-title">Pantauan formasi SSCASN</h3>
                {info?.seleksi?.length ? (
                  <ul className="fm-events">
                    {info.seleksi.map((s) => (
                      <li key={s.nama} className={`fm-event is-${s.status}`}>
                        <div className="fm-event-head">
                          <p className="fm-event-name">{s.nama}</p>
                          <span className="fm-event-status">
                            {s.status === "buka" ? "Pendaftaran dibuka" : s.status === "ditutup" ? "Sudah ditutup" : s.status === "segera" ? "Segera dibuka" : "Cek jadwal"}
                          </span>
                        </div>
                        <p className="fm-event-meta">
                          <Num v={s.kursi} /> kursi di {angka(s.instansi)} instansi
                        </p>
                        {s.status !== "ditutup" && <p className="fm-event-note">{s.catatan}</p>}
                      </li>
                    ))}
                  </ul>
                ) : infoFailed ? (
                  <p className="fm-muted">
                    Pantauan formasi belum bisa dimuat. Kamu tetap bisa memilih jurusan di langkah 1, atau buka{" "}
                    <a href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noopener noreferrer">
                      daftar formasi SSCASN
                    </a>
                    .
                  </p>
                ) : info ? (
                  <p className="fm-muted">
                    Daftar formasi sedang disiapkan. Sementara itu, buka{" "}
                    <a href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noopener noreferrer">
                      daftar formasi SSCASN
                    </a>
                    .
                  </p>
                ) : (
                  <p className="fm-muted">Memuat pantauan formasi...</p>
                )}
                <p className="fm-idle-cta">Pilih jurusan di langkah 1. Formasi yang menerima ijazahmu muncul di sini.</p>
              </div>
            )}

            {prodi && result.state === "loading" && !r && <p className="fm-muted fm-pad">Mencocokkan {titleCase(prodi)} dengan daftar formasi...</p>}

            {prodi && result.state === "error" && (
              <div className="fm-pad">
                <h3 className="fm-result-title">Formasi belum bisa dimuat</h3>
                <p className="fm-muted">Koneksi ke server GASCPNS terputus. Pilihanmu tidak hilang.</p>
                <button type="button" className="btn btn-blue" onClick={search}>
                  Muat ulang hasil
                </button>
              </div>
            )}

            {prodi && r && result.state !== "error" && (
              <div className={result.state === "loading" ? "is-refreshing" : ""}>
                {r.formasi === 0 ? (
                  <div className="fm-pad">
                    <h3 className="fm-result-title">Belum ada formasi untuk {titleCase(prodi)}</h3>
                    <p className="fm-muted">
                      {filtersOn
                        ? "Tidak ada formasi terbuka yang cocok dengan semua pilihanmu. Longgarkan usia, provinsi, atau jalur untuk melihat lebih banyak."
                        : "Instansi menambah formasi bertahap selama masa pendaftaran. Cek lagi beberapa hari ke depan, dan pastikan nama prodi sama persis dengan ijazah."}
                    </p>
                    {filtersOn && (
                      <button type="button" className="btn btn-white" onClick={resetFilters}>
                        Hapus filter usia, provinsi, dan jalur
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="fm-summary">
                      <p className="fm-summary-big">
                        <span>
                          <Num v={r.formasi} /> formasi,
                        </span>
                        <span>
                          <Num v={r.kursi} /> kursi
                        </span>
                      </p>
                      <p className="fm-summary-line">
                        di {angka(r.instansi)} instansi menerima <strong>{titleCase(prodi)}</strong>
                        {usia !== null && <> untuk usia {usia} tahun</>}.
                        {r.gaji && <> Penghasilan yang dicantumkan Rp{(r.gaji[0] / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} sampai {(r.gaji[1] / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} juta per bulan.</>}
                      </p>
                      {r.baru?.formasi > 0 && (
                        <p className="fm-summary-new">
                          <strong>+{angka(r.baru.formasi)} formasi baru</strong> ({angka(r.baru.kursi)} kursi) ditambahkan instansi dalam {r.baru.jam} jam
                          terakhir.
                        </p>
                      )}
                      {provinsi && r.kursi_di_provinsi !== null && (
                        <p className="fm-summary-note">
                          <strong className="num">{angka(r.kursi_di_provinsi)}</strong> kursi jelas di {provinsi}.{" "}
                          <strong className="num">{angka(r.kursi_lokasi_belum_jelas)}</strong> kursi lainnya ada di unit pusat yang
                          penempatannya ditentukan instansi, jadi ikut ditampilkan.
                        </p>
                      )}
                    </div>

                    {r.per_instansi.length > 1 && (
                      <div className="fm-bars">
                        <h3 className="fm-result-sub">Kursi per instansi</h3>
                        <ul>
                          {r.per_instansi.slice(0, 5).map((p) => (
                            <li key={p.instansi}>
                              <div className="fm-bar-top">
                                <span>{p.instansi}</span>
                                <Num v={p.kursi} />
                              </div>
                              <span className="fm-bar" aria-hidden="true">
                                <span style={{ width: `${Math.max(2, (p.kursi / r.per_instansi[0].kursi) * 100)}%` }} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <FormasiPeta
                      data={peta}
                      provinsi={provinsi}
                      onPick={(name) => {
                        setProvinsi(name);
                        trackEvent("formasi_peta_pick", { provinsi: name || "semua", pendidikan: prodi });
                      }}
                    />

                    {groups.map((g) => (
                      <React.Fragment key={g.key}>
                        <h3 className="fm-result-sub fm-list-title">{g.title}</h3>
                        <ul className="fm-cards">
                          {g.items.map((f) => (
                            <FormasiCard key={f.id} f={f} />
                          ))}
                        </ul>
                      </React.Fragment>
                    ))}

                    {sisa > 0 && (
                      <div className="fm-unlock">
                        <p className="fm-unlock-title">
                          Masih ada <span className="num">{angka(sisa)}</span> formasi lagi untuk ijazahmu.
                        </p>
                        <p className="fm-unlock-copy">
                          Buka daftar lengkapnya di akun GASCPNS gratis: lihat peluangmu dari skor tryout, saring formasi yang
                          khusus jurusanmu, simpan formasi incaran, dan dapat kabar saat ada formasi baru.
                        </p>
                        <a
                          href={unlockHref}
                          className="btn btn-gold btn-lg btn-block"
                          onClick={() => trackEvent("tryout_cta_click", { location: "cek_formasi", pendidikan: prodi, sisa_formasi: sisa })}
                        >
                          {signedIn ? `Buka ${angka(r.formasi)} formasi di akunmu` : `Daftar gratis, buka ${angka(r.formasi)} formasi`}
                        </a>
                      </div>
                    )}

                    <div className="fm-share">
                      <button type="button" className="btn btn-white btn-sm" onClick={share}>
                        {copied ? "Tautan disalin" : "Bagikan hasil ini"}
                      </button>
                      <span className="visually-hidden" aria-live="polite">
                        {copied ? "Tautan hasil disalin ke papan klip" : ""}
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}

            <p className="fm-source">
              Sumber: daftar formasi resmi{" "}
              <a href="https://sscasn.bkn.go.id/daftar-formasi/" target="_blank" rel="noopener noreferrer">
                SSCASN BKN
              </a>
              {info?.dicek && <>, data per {new Date(info.dicek).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</>}. Pastikan rincian di
              SSCASN sebelum mendaftar. GASCPNS bukan situs resmi BKN.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FormasiComp;
