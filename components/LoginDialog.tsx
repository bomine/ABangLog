"use client";

import { FormEvent, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function LoginDialog({ open, onClose, onSuccess }: Props) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin })
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? "로그인에 실패했습니다.");
      return;
    }

    setPin("");
    onSuccess();
  }

  return (
    <div className="dialog" role="dialog" aria-modal="true">
      <form className="dialog-panel small" onSubmit={submit}>
        <div className="dialog-head">
          <h2>관리자 로그인</h2>
          <button type="button" className="button" onClick={onClose}>
            닫기
          </button>
        </div>
        <label className="field">
          <span>PIN</span>
          <input
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 6))}
            type="password"
            inputMode="numeric"
            pattern="\d{1,6}"
            maxLength={6}
            autoFocus
          />
        </label>
        {error ? <p className="error">{error}</p> : null}
        <button className="button primary" disabled={loading}>
          {loading ? "확인 중" : "로그인"}
        </button>
      </form>
    </div>
  );
}
