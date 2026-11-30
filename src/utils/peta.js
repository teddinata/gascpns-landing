// Tile map of Indonesia's 38 provinces: one equal box per province on a 16 x 6 grid, west to east, so a small
// province with many kursi reads as clearly as Papua. [name, column, row, short code]
export const TILES = [
  ["Aceh", 0, 0, "ACE"],
  ["Sumatera Utara", 1, 1, "SUT"],
  ["Riau", 2, 1, "RIA"],
  ["Kepulauan Riau", 3, 1, "KRI"],
  ["Sumatera Barat", 1, 2, "SBR"],
  ["Jambi", 2, 2, "JAM"],
  ["Sumatera Selatan", 3, 2, "SSL"],
  ["Kepulauan Bangka Belitung", 4, 2, "BBL"],
  ["Bengkulu", 2, 3, "BKL"],
  ["Lampung", 3, 3, "LAM"],
  ["Banten", 4, 4, "BTN"],
  ["DKI Jakarta", 5, 3, "DKI"],
  ["Jawa Barat", 5, 4, "JBR"],
  ["Jawa Tengah", 6, 4, "JTG"],
  ["DI Yogyakarta", 6, 5, "DIY"],
  ["Jawa Timur", 7, 4, "JTM"],
  ["Bali", 8, 4, "BAL"],
  ["Nusa Tenggara Barat", 9, 4, "NTB"],
  ["Nusa Tenggara Timur", 10, 4, "NTT"],
  ["Kalimantan Barat", 5, 1, "KBR"],
  ["Kalimantan Tengah", 6, 2, "KTG"],
  ["Kalimantan Selatan", 7, 2, "KSL"],
  ["Kalimantan Timur", 7, 1, "KTM"],
  ["Kalimantan Utara", 7, 0, "KUT"],
  ["Sulawesi Barat", 8, 2, "SBA"],
  ["Sulawesi Tengah", 9, 1, "STG"],
  ["Sulawesi Selatan", 8, 3, "SSE"],
  ["Sulawesi Tenggara", 9, 3, "SGT"],
  ["Gorontalo", 10, 1, "GOR"],
  ["Sulawesi Utara", 11, 1, "SUL"],
  ["Maluku Utara", 12, 1, "MUT"],
  ["Maluku", 12, 3, "MAL"],
  ["Papua Barat Daya", 13, 1, "PBD"],
  ["Papua Barat", 14, 1, "PBR"],
  ["Papua", 15, 1, "PAP"],
  ["Papua Tengah", 14, 2, "PTG"],
  ["Papua Pegunungan", 15, 2, "PPG"],
  ["Papua Selatan", 15, 3, "PSL"],
];

// Four shades of the brand blue by rank among provinces that have kursi; 0 stays white.
export function shade(kursi, sortedNonZero) {
  if (!kursi) return 0;
  const n = sortedNonZero.length;
  const rank = sortedNonZero.indexOf(kursi);
  const q = n <= 1 ? 1 : rank / (n - 1);
  return q < 0.25 ? 1 : q < 0.5 ? 2 : q < 0.75 ? 3 : 4;
}
