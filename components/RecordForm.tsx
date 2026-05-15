"use client";

import { FormEvent, useEffect, useState } from "react";
import type { EscapeRecordView } from "@/app/page";

type ThemeOption = {
  id: string;
  roomName: string;
  brand: string;
  branch: string;
  area: string;
  themeUrl: string;
  genre: string;
  tags: string;
};

type Props = {
  open: boolean;
  record: EscapeRecordView | null;
  onClose: () => void;
  onSaved: () => void;
};

const defaults = {
  playedAt: new Date().toISOString().slice(0, 10),
  roomName: "",
  brand: "",
  branch: "",
  area: "",
  themeUrl: "",
  genre: "",
  players: 2,
  result: "SUCCESS",
  limitMinutes: 60,
  elapsedMinutes: 0,
  hints: 0,
  difficulty: 3,
  fear: 1,
  activity: 3,
  lockRatio: 50,
  deviceRatio: 50,
  storyRating: 3,
  interiorRating: 3,
  puzzleRating: 3,
  satisfaction: 3,
  publicReview: "",
  spoilerMemo: "",
  tags: ""
};

export default function RecordForm({ open, record, onClose, onSaved }: Props) {
  const [form, setForm] = useState<Record<string, string | number>>(defaults);
  const [themes, setThemes] = useState<ThemeOption[]>([]);
  const [selectedThemeId, setSelectedThemeId] = useState("");
  const [error, setError] = useState("");
  const [themeError, setThemeError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (record) {
      setForm({ ...defaults, ...record });
    } else {
      setForm(defaults);
    }
  }, [record, open]);

  const loadThemes = () => {
    fetch("/api/themes", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "테마 목록을 불러오지 못했습니다.");
        setThemes(data.themes ?? []);
        setThemeError("");
      })
      .catch((err) => {
        setThemes([]);
        setThemeError(err instanceof Error ? err.message : "테마 목록을 불러오지 못했습니다.");
      });
  };

  useEffect(() => {
    if (!open) return;

    loadThemes();
    const timer = window.setInterval(loadThemes, 30000);

    return () => window.clearInterval(timer);
  }, [open]);

  if (!open) return null;

  const set = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const selectTheme = (themeId: string) => {
    setSelectedThemeId(themeId);
    const theme = themes.find((item) => item.id === themeId);
    if (!theme) return;

    setForm((current) => ({
      ...current,
      roomName: theme.roomName,
      brand: theme.brand,
      branch: theme.branch,
      area: theme.area,
      themeUrl: theme.themeUrl,
      genre: theme.genre,
      tags: theme.tags || current.tags
    }));
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const response = await fetch(record ? `/api/records/${record.id}` : "/api/records", {
      method: record ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const data = await response.json().catch(() => ({}));
    setSaving(false);

    if (!response.ok) {
      setError(data.error ?? "저장에 실패했습니다.");
      return;
    }

    onSaved();
  }

  return (
    <div className="dialog" role="dialog" aria-modal="true">
      <form className="dialog-panel" onSubmit={submit}>
        <div className="dialog-head">
          <h2>{record ? "기록 수정" : "새 기록"}</h2>
          <button className="button" type="button" onClick={onClose}>
            닫기
          </button>
        </div>

        <Section title="기본 정보">
          <label className="field full">
            <span>테마 선택</span>
            <select value={selectedThemeId} onChange={(event) => selectTheme(event.target.value)}>
              <option value="">직접 입력</option>
              {themes.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {[theme.area, theme.brand, theme.branch, theme.roomName].filter(Boolean).join(" · ")}
                </option>
              ))}
            </select>
          </label>
          {themeError ? <p className="error field full">{themeError}</p> : null}
          <Text name="roomName" label="테마명" value={form.roomName} onChange={set} required />
          <Text name="playedAt" label="플레이 날짜" value={form.playedAt} onChange={set} type="date" required />
          <Text name="brand" label="브랜드" value={form.brand} onChange={set} />
          <Text name="branch" label="지점" value={form.branch} onChange={set} />
          <Text name="area" label="지역" value={form.area} onChange={set} />
          <Text name="genre" label="장르" value={form.genre} onChange={set} />
          <Text name="themeUrl" label="테마 URL" value={form.themeUrl} onChange={set} />
          <Text name="tags" label="태그" value={form.tags} onChange={set} />
        </Section>

        <Section title="플레이 결과">
          <label className="field">
            <span>결과</span>
            <select value={String(form.result)} onChange={(event) => set("result", event.target.value)}>
              <option value="SUCCESS">성공</option>
              <option value="FAIL">실패</option>
            </select>
          </label>
          <Text name="players" label="인원" value={form.players} onChange={set} type="number" min={1} />
          <Text name="limitMinutes" label="제한 시간" value={form.limitMinutes} onChange={set} type="number" min={1} />
          <Text name="elapsedMinutes" label="소요 시간" value={form.elapsedMinutes} onChange={set} type="number" min={0} />
          <Text name="hints" label="힌트" value={form.hints} onChange={set} type="number" min={0} />
        </Section>

        <Section title="평가">
          {[
            ["difficulty", "난이도", 1, 5],
            ["fear", "공포도", 1, 5],
            ["activity", "활동성", 1, 5],
            ["lockRatio", "자물쇠 비율", 0, 100],
            ["deviceRatio", "장치 비율", 0, 100],
            ["storyRating", "스토리", 1, 5],
            ["interiorRating", "인테리어", 1, 5],
            ["puzzleRating", "문제", 1, 5],
            ["satisfaction", "만족도", 1, 5]
          ].map(([name, label, min, max]) => (
            <Text
              key={String(name)}
              name={String(name)}
              label={String(label)}
              value={form[String(name)]}
              onChange={set}
              type="number"
              min={Number(min)}
              max={Number(max)}
            />
          ))}
        </Section>

        <Section title="후기/메모">
          <LongText name="publicReview" label="공개 후기" value={form.publicReview} onChange={set} />
          <LongText name="spoilerMemo" label="스포일러 메모" value={form.spoilerMemo} onChange={set} />
        </Section>

        {error ? <p className="error">{error}</p> : null}
        <button className="button primary" disabled={saving}>
          {saving ? "저장 중" : "저장"}
        </button>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="form-section">
      <h3>{title}</h3>
      <div className="form-grid">{children}</div>
    </section>
  );
}

function Text({
  name,
  label,
  value,
  onChange,
  type = "text",
  required,
  min,
  max
}: {
  name: string;
  label: string;
  value: string | number;
  onChange: (key: string, value: string) => void;
  type?: string;
  required?: boolean;
  min?: number;
  max?: number;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        name={name}
        value={String(value ?? "")}
        onChange={(event) => onChange(name, event.target.value)}
        type={type}
        required={required}
        min={min}
        max={max}
      />
    </label>
  );
}

function LongText({
  name,
  label,
  value,
  onChange
}: {
  name: string;
  label: string;
  value: string | number;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <label className="field full">
      <span>{label}</span>
      <textarea name={name} value={String(value ?? "")} onChange={(event) => onChange(name, event.target.value)} />
    </label>
  );
}
