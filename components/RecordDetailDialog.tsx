"use client";

import { useEffect, useState } from "react";
import type { EscapeRecordView } from "@/app/page";

type Props = {
  record: EscapeRecordView | null;
  isAdmin: boolean;
  onClose: () => void;
};

export default function RecordDetailDialog({ record, isAdmin, onClose }: Props) {
  const [detail, setDetail] = useState<EscapeRecordView | null>(record);
  const [error, setError] = useState("");

  useEffect(() => {
    setDetail(record);
    setError("");
    if (!record) return;

    fetch(`/api/records/${record.id}`, { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "상세 기록을 불러오지 못했습니다.");
        setDetail(data.record);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "상세 기록을 불러오지 못했습니다."));
  }, [record]);

  if (!record || !detail) return null;

  return (
    <div className="dialog" role="dialog" aria-modal="true">
      <section className="dialog-panel">
        <div className="dialog-head">
          <div>
            <h2>{detail.roomName}</h2>
            <p className="meta">{[detail.brand, detail.branch, detail.area].filter(Boolean).join(" · ")}</p>
          </div>
          <button className="button" onClick={onClose}>
            닫기
          </button>
        </div>

        <div className="metric-row">
          <Metric label="결과" value={detail.result === "SUCCESS" ? "성공" : "실패"} />
          <Metric label="플레이 인원" value={`${detail.players}명`} />
          <Metric label="시간" value={`${detail.elapsedMinutes}/${detail.limitMinutes}분`} />
          <Metric label="힌트" value={detail.hints} />
          {isAdmin && detail.difficulty !== undefined ? <Metric label="난이도" value={`${detail.difficulty}/5`} /> : null}
          <Metric label="자물쇠" value={`${detail.lockRatio}%`} />
          <Metric label="장치" value={`${detail.deviceRatio}%`} />
        </div>

        {error ? <p className="error">{error}</p> : null}

        <h3>공개 후기</h3>
        <p className="review">{detail.publicReview || "공개 후기가 아직 없습니다."}</p>

        <h3>스포일러 메모</h3>
        {isAdmin && "spoilerMemo" in detail ? (
          <p className="spoiler">{detail.spoilerMemo || "스포일러 메모가 없습니다."}</p>
        ) : (
          <p className="spoiler">관리자 로그인 후 확인 가능</p>
        )}

        {detail.themeUrl ? (
          <a className="button" href={detail.themeUrl} target="_blank" rel="noreferrer">
            테마 페이지 열기
          </a>
        ) : null}
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
