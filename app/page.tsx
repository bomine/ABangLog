"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import LoginDialog from "@/components/LoginDialog";
import RecordCard from "@/components/RecordCard";
import RecordForm from "@/components/RecordForm";
import RecordDetailDialog from "@/components/RecordDetailDialog";
import StatsDashboard from "@/components/StatsDashboard";
import FilterBar, { Filters } from "@/components/FilterBar";
import EmptyState from "@/components/EmptyState";
import LoadingState from "@/components/LoadingState";

export type EscapeRecordView = {
  id: string;
  createdAt: string;
  updatedAt: string;
  playedAt: string;
  roomName: string;
  brand: string;
  branch: string;
  area: string;
  themeUrl: string;
  genre: string;
  players: number;
  result: "SUCCESS" | "FAIL";
  limitMinutes: number;
  elapsedMinutes: number;
  hints: number;
  difficulty?: number;
  fear: number;
  activity: number;
  lockRatio: number;
  deviceRatio: number;
  storyRating: number;
  interiorRating: number;
  puzzleRating: number;
  satisfaction: number;
  publicReview: string;
  spoilerMemo?: string;
  tags: string;
  isDeleted: string;
};

const initialFilters: Filters = {
  q: "",
  area: "ALL",
  genre: "ALL",
  sort: "playedAt"
};

export default function Page() {
  const [records, setRecords] = useState<EscapeRecordView[]>([]);
  const [filterOptions, setFilterOptions] = useState<{ areas: string[]; genres: string[] }>({
    areas: [],
    genres: []
  });
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsVersion, setStatsVersion] = useState(0);
  const [loginOpen, setLoginOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<EscapeRecordView | null>(null);
  const [detailRecord, setDetailRecord] = useState<EscapeRecordView | null>(null);

  const queryString = useMemo(() => new URLSearchParams(filters).toString(), [filters]);

  const loadMe = useCallback(async () => {
    const response = await fetch("/api/auth/me", { cache: "no-store" });
    const data = await response.json();
    setIsAdmin(Boolean(data.isAdmin));
  }, []);

  const loadRecords = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/records?${queryString}`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "목록을 불러오지 못했습니다.");
      setRecords(data.records);
      setFilterOptions(data.filters);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [queryString]);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  useEffect(() => {
    if (!isAdmin && filters.sort === "difficulty") {
      setFilters((current) => ({ ...current, sort: "playedAt" }));
    }
  }, [filters.sort, isAdmin]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      loadRecords(true);
      setStatsVersion((version) => version + 1);
    }, 30000);

    return () => window.clearInterval(timer);
  }, [loadRecords]);

  const refresh = async () => {
    await loadMe();
    await loadRecords();
    setStatsVersion((version) => version + 1);
  };

  return (
    <main>
      <Header
        isAdmin={isAdmin}
        onLogin={() => setLoginOpen(true)}
        onLogout={async () => {
          await fetch("/api/auth/logout", { method: "POST" });
          await refresh();
        }}
        onNew={() => {
          setEditingRecord(null);
          setFormOpen(true);
        }}
      />

      <section className="shell">
        <StatsDashboard version={statsVersion} />
        <FilterBar filters={filters} options={filterOptions} isAdmin={isAdmin} onChange={setFilters} />

        {error ? <p className="error">{error}</p> : null}
        {isLoading ? <LoadingState /> : null}
        {!isLoading && records.length === 0 ? <EmptyState /> : null}

        <div className="record-grid">
          {records.map((record) => (
            <RecordCard
              key={record.id}
              record={record}
              isAdmin={isAdmin}
              onOpen={() => setDetailRecord(record)}
              onEdit={() => {
                setEditingRecord(record);
                setFormOpen(true);
              }}
              onDelete={async () => {
                if (!confirm("이 기록을 삭제 처리할까요?")) return;
                const response = await fetch(`/api/records/${record.id}`, { method: "DELETE" });
                if (!response.ok) {
                  const data = await response.json().catch(() => ({}));
                  alert(data.error ?? "삭제에 실패했습니다.");
                  return;
                }
                await loadRecords();
                setStatsVersion((version) => version + 1);
              }}
            />
          ))}
        </div>
      </section>

      <LoginDialog
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={async () => {
          setLoginOpen(false);
          await refresh();
        }}
      />
      <RecordForm
        open={formOpen}
        record={editingRecord}
        onClose={() => setFormOpen(false)}
        onSaved={async () => {
          setFormOpen(false);
          await loadRecords();
          setStatsVersion((version) => version + 1);
        }}
      />
      <RecordDetailDialog record={detailRecord} isAdmin={isAdmin} onClose={() => setDetailRecord(null)} />
    </main>
  );
}
