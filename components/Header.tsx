"use client";

import { useState } from "react";

type HeaderProps = {
  isAdmin: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onNew: () => void;
};

export default function Header({ isAdmin, onLogin, onLogout, onNew }: HeaderProps) {
  const [adminClicks, setAdminClicks] = useState(0);

  const handleHiddenAdminClick = () => {
    const nextClicks = adminClicks + 1;
    if (nextClicks >= 10) {
      setAdminClicks(0);
      onLogin();
      return;
    }
    setAdminClicks(nextClicks);
  };

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-row">
          <h1>A Bang Log</h1>
          <div className="actions">
            {isAdmin ? (
              <>
                <button className="button primary" onClick={onNew}>
                  새 기록
                </button>
                <button className="button" onClick={onLogout}>
                  로그아웃
                </button>
              </>
            ) : (
              <button
                type="button"
                className="hidden-admin-trigger"
                aria-label="숨겨진 설정"
                onClick={handleHiddenAdminClick}
              />
            )}
          </div>
        </div>
        <p>방탈출 플레이 기록과 후기, 스포일러 메모를 한곳에</p>
      </div>
    </header>
  );
}
