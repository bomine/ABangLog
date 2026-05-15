import type { EscapeRecordView } from "@/app/page";

type Props = {
  record: EscapeRecordView;
  isAdmin: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export default function RecordCard({ record, isAdmin, onOpen, onEdit, onDelete }: Props) {
  return (
    <article className="record-card">
      <div className="card-top">
        <span className={record.result === "SUCCESS" ? "badge" : "badge fail"}>
          {record.result === "SUCCESS" ? "성공" : "실패"}
        </span>
        <span className="meta">{record.playedAt}</span>
      </div>
      <h2>{record.roomName}</h2>
      <p className="meta">
        {[record.brand, record.branch, record.area, record.genre].filter(Boolean).join(" · ") || "기본 정보 미입력"}
      </p>
      <div className="metric-row">
        <div className="metric">
          <span>만족도</span>
          <strong>{record.satisfaction}/5</strong>
        </div>
        {isAdmin && record.difficulty !== undefined ? (
          <div className="metric">
            <span>난이도</span>
            <strong>{record.difficulty}/5</strong>
          </div>
        ) : null}
        <div className="metric">
          <span>힌트</span>
          <strong>{record.hints}</strong>
        </div>
      </div>
      <p className="review">{record.publicReview || "공개 후기가 아직 없습니다."}</p>
      <div className="card-actions">
        <button className="button" onClick={onOpen}>
          상세
        </button>
        {isAdmin ? (
          <div className="actions">
            <button className="button" onClick={onEdit}>
              수정
            </button>
            <button className="button danger" onClick={onDelete}>
              삭제
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
