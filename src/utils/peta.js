// Province outlines (public/peta-provinsi.json): 38 provinces from "Indonesia GeoJSON & TopoJSON Maps (38 Provinces)"
// by Deny Herianto, CC BY 4.0, simplified to SVG paths. Fetched once, only when a map is shown.
let outlines;
export const loadOutlines = () => {
  outlines ??= fetch("/peta-provinsi.json").then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
  return outlines.catch((e) => {
    outlines = undefined;
    throw e;
  });
};

export const ATTRIBUTION = {
  text: "Batas provinsi: Indonesia GeoJSON & TopoJSON Maps (38 Provinces), Deny Herianto, CC BY 4.0, disederhanakan.",
  url: "https://github.com/denyherianto/indonesia-geojson-topojson-maps-with-38-provinces",
};

// Four shades of the brand blue by rank among provinces that have kursi; 0 stays white.
export function shade(kursi, sortedNonZero) {
  if (!kursi) return 0;
  const n = sortedNonZero.length;
  const rank = sortedNonZero.indexOf(kursi);
  const q = n <= 1 ? 1 : rank / (n - 1);
  return q < 0.25 ? 1 : q < 0.5 ? 2 : q < 0.75 ? 3 : 4;
}
