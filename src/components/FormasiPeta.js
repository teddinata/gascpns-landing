import React, { useState } from "react";
import { TILES, shade } from "../utils/peta";
import { angka } from "../utils/formasi";

// Province tile map for one ijazah. Tiles are a picture (and mouse shortcut); the ranked list below is the control,
// so it works by touch and keyboard at any width.
const FormasiPeta = ({ data, provinsi, onPick }) => {
  const [all, setAll] = useState(false);
  if (!data) return null;

  const rows = data.provinsi;
  const by = Object.fromEntries(rows.map((r) => [r.provinsi, r]));
  const sorted = rows.map((r) => r.kursi).filter(Boolean).sort((a, b) => a - b);
  const ranked = rows.filter((r) => r.kursi > 0).sort((a, b) => b.kursi - a.kursi);
  const placed = ranked.reduce((n, r) => n + r.kursi, 0);
  const total = placed + data.tanpa_provinsi.kursi;
  const shown = all ? ranked : ranked.slice(0, 6);

  return (
    <div className="fm-peta">
      <h3 className="fm-result-sub">Sebaran kursi per provinsi</h3>
      <div className="fm-peta-grid" aria-hidden="true">
        {TILES.map(([name, col, row, code]) => {
          const r = by[name] || { kursi: 0 };
          return (
            <button
              key={name}
              type="button"
              tabIndex={-1}
              className={`fm-tile s${shade(r.kursi, sorted)} ${provinsi === name ? "is-on" : ""}`}
              style={{ gridColumn: col + 1, gridRow: row + 1 }}
              title={`${name}: ${angka(r.kursi)} kursi`}
              onClick={() => r.kursi && onPick(provinsi === name ? "" : name)}
            >
              {code}
            </button>
          );
        })}
      </div>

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
    </div>
  );
};

export default FormasiPeta;
