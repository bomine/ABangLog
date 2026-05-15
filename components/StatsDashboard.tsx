"use client";

import { useEffect, useState } from "react";

type Stats = {
  totalPlays: number;
  successRate: number;
  averageSatisfaction: number;
  averageHints: number;
  topBrand: string;
  topArea: string;
  monthlyPlays: Array<{ label: string; value: number }>;
  genrePlays: Array<{ label: string; value: number }>;
  averageDifficulty?: number;
  averageFear: number;
  averageActivity: number;
};

export default function StatsDashboard({ version }: { version: number }) {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => setStats(data.stats))
      .catch(() => setStats(null));
  }, [version]);

  if (!stats) return null;

  const cards = [
    ["총 플레이", `${stats.totalPlays}회`],
    ["성공률", `${stats.successRate.toFixed(1)}%`],
    ["평균 만족도", stats.averageSatisfaction.toFixed(1)],
    ["평균 힌트", stats.averageHints.toFixed(1)],
    ["최다 브랜드", stats.topBrand],
    ["최다 지역", stats.topArea],
    ["공포도 평균", stats.averageFear.toFixed(1)],
    ["활동성 평균", stats.averageActivity.toFixed(1)]
  ];

  if (stats.averageDifficulty !== undefined) {
    cards.splice(6, 0, ["난이도 평균", stats.averageDifficulty.toFixed(1)]);
  }

  return (
    <section className="stats-grid">
      {cards.map(([label, value]) => (
        <div className="stat-card" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
      <div className="stat-card">
        <span>월별 플레이</span>
        <strong>{stats.monthlyPlays.map((item) => `${item.label} ${item.value}`).join(" · ") || "-"}</strong>
      </div>
      <div className="stat-card">
        <span>장르별 플레이</span>
        <strong>{stats.genrePlays.map((item) => `${item.label} ${item.value}`).join(" · ") || "-"}</strong>
      </div>
    </section>
  );
}
