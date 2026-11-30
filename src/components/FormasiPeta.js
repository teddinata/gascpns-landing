import React, { useEffect, useState } from "react";
import { ATTRIBUTION, loadOutlines, shade } from "../utils/peta";
import { angka } from "../utils/formasi";

// Map of kursi per province for one ijazah. The map is a picture and a mouse shortcut; the ranked list below is
// the control, so it works by touch and keyboard at any width.
const FormasiPeta = ({ data, provinsi, onPick }) => {
  const [all, setAll] = useState(false);
  const [shapes, setShapes] = useState(null);
  const [hover, setHover] = useState(null);

  useEffect(() => {
    let active = true;
    loadOutlines()
      .then((d) => active && setShapes(d))
      .catch(() => active && setShapes(null));
    return () => {
      active = false;
    };
  }, []);

  if (!data) return null;

  const rows = data.provinsi;
  const by = Object.fromEntries(rows.map((r) => [r.provinsi, r]));
  const sorted = rows.map((r) => r.kursi).filter(Boolean).sort((a, b) => a - b);
  const ranked = rows.filter((r) => r.kursi > 0).sort((a, b) => b.kursi - a.kursi);
  const total = ranked.reduce((n, r) => n + r.kursi, 0) + data.tanpa_provinsi.kursi;
  const shown = all ? ranked : ranked.slice(0, 6);
  // The selected province is drawn last so its outline sits on top of its neighbours.
  const ordered = shapes ? [...shapes.provinsi].sort((a, b) => (a.provinsi === provinsi) - (b.provinsi === provinsi)) : [];
  const info = hover || provinsi;

  return (
    <div className="fm-peta">
      <h3 className="fm-result-sub">Sebaran kursi per provinsi</h3>

      {shapes && (
        <div className="fm-map">
          <svg viewBox={shapes.viewBox} role="img" aria-label="Peta sebaran kursi per provinsi. Daftar provinsi ada di bawah peta.">
            {ordered.map((p) => {
              const k = by[p.provinsi]?.kursi || 0;
              return (
                <path
                  key={p.provinsi}
                  d={p.d}
                  className={`fm-prov s${shade(k, sorted)} ${provinsi === p.provinsi ? "is-on" : ""} ${k ? "has-kursi" : ""}`}
                  onMouseEnter={() => setHover(p.provinsi)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => k && onPick(provinsi === p.provinsi ? "" : p.provinsi)}
                >
                  <title>{`${p.provinsi}: ${angka(k)} kursi`}</title>
                </path>
              );
            })}
          </svg>
          {info && (
            <p className="fm-map-info" aria-hidden="true">
              <strong>{info}</strong> {angka(by[info]?.kursi || 0)} kursi
            </p>
          )}
        </div>
      )}

      <p className="fm-peta-legend">
        <span className="fm-tile-key s1" /> sedikit
        <span className="fm-tile-key s4" /> banyak kursi
        <span className="fm-tile-key s0" /> belum ada
      </p>

      {data.tanpa_provinsi.kursi > 0 && (
        <p className="fm-peta-unplaced">
          <strong className="num">{angka(data.tanpa_provinsi.kursi)}</strong> kursi
          {total ? ` (${Math.round((data.tanpa_provinsi.kursi / total) * 100)}%)` : ""} ada di unit pusat yang penempatannya
          ditentukan instansi, jadi tidak masuk peta.
        </p>
      )}

      {ranked.length > 0 ? (
        <>
          <ul className="fm-peta-list" aria-label="Provinsi dengan kursi terbanyak">
            {shown.map((r) => (
              <li key={r.provinsi}>
                <button
                  type="button"
                  className={`fm-peta-row ${provinsi === r.provinsi ? "is-on" : ""}`}
                  aria-pressed={provinsi === r.provinsi}
                  onClick={() => onPick(provinsi === r.provinsi ? "" : r.provinsi)}
                >
                  <span>{r.provinsi}</span>
                  <span className="num">{angka(r.kursi)} kursi</span>
                </button>
              </li>
            ))}
          </ul>
          {ranked.length > 6 && (
            <button type="button" className="link-btn" aria-expanded={all} onClick={() => setAll((v) => !v)}>
              {all ? "Ringkas" : `Lihat ${ranked.length - 6} provinsi lain`}
            </button>
          )}
        </>
      ) : (
        <p className="fm-muted">Belum ada kursi yang lokasinya jelas per provinsi untuk pilihan ini.</p>
      )}

      {shapes && (
        <p className="fm-map-credit">
          <a href={ATTRIBUTION.url} target="_blank" rel="noopener noreferrer">
            {ATTRIBUTION.text}
          </a>
        </p>
      )}
    </div>
  );
};

export default FormasiPeta;
