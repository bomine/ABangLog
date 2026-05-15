import { EscapeRecord } from "./records";

function average(records: EscapeRecord[], field: keyof EscapeRecord) {
  if (records.length === 0) return 0;
  return records.reduce((sum, record) => sum + Number(record[field] || 0), 0) / records.length;
}

function topBy(records: EscapeRecord[], field: keyof EscapeRecord) {
  const counts = new Map<string, number>();
  records.forEach((record) => {
    const key = String(record[field] || "미입력");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });

  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-";
}

function countBy(records: EscapeRecord[], getKey: (record: EscapeRecord) => string) {
  return [...records.reduce((map, record) => {
    const key = getKey(record) || "미입력";
    map.set(key, (map.get(key) ?? 0) + 1);
    return map;
  }, new Map<string, number>())].map(([label, value]) => ({ label, value }));
}

export function buildStats(records: EscapeRecord[]) {
  const total = records.length;
  const success = records.filter((record) => record.result === "SUCCESS").length;

  return {
    totalPlays: total,
    successRate: total ? (success / total) * 100 : 0,
    averageSatisfaction: average(records, "satisfaction"),
    averageHints: average(records, "hints"),
    topBrand: topBy(records, "brand"),
    topArea: topBy(records, "area"),
    monthlyPlays: countBy(records, (record) => String(record.playedAt).slice(0, 7)).sort((a, b) =>
      a.label.localeCompare(b.label)
    ),
    genrePlays: countBy(records, (record) => String(record.genre)),
    averageDifficulty: average(records, "difficulty"),
    averageFear: average(records, "fear"),
    averageActivity: average(records, "activity")
  };
}
