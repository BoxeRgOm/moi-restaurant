import { useState } from 'react';
import { useBackHandler } from '../hooks/useBackHandler';
import { APP_VERSION } from '../version';
import { ChevronRight } from './icons';

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

/** 인트로 왼쪽 위 더보기 메뉴 */
type Props = {
  /** 나의 최고 스테이지(0이면 아직 기록 없음) */
  bestStage: number;
  onGuests: () => void;
  onTutorial: () => void;
};

export function IntroMenu({ bestStage, onGuests, onTutorial }: Props) {
  const [open, setOpen] = useState(false);
  // 메뉴가 열려 있을 때 뒤로가기 → 메뉴만 닫는다
  useBackHandler(open ? () => setOpen(false) : null);

  return (
    <>
      <button
        type="button"
        className="menu-button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <MenuIcon />
        더보기
      </button>
      {open && (
        <div className="menu-layer" onClick={() => setOpen(false)}>
          <div className="menu-panel" role="dialog" aria-label="더보기" onClick={(e) => e.stopPropagation()}>
            <div className="menu-row">
              <span>나의 최고 스테이지</span>
              <span className={bestStage ? 'menu-best' : 'menu-value'}>{bestStage ? `${bestStage} 스테이지` : '기록 없음'}</span>
            </div>
            <div className="menu-row">
              <span>버전 정보</span>
              <span className="menu-value">{APP_VERSION}</span>
            </div>
            <button
              type="button"
              className="menu-row"
              onClick={() => {
                setOpen(false);
                onTutorial();
              }}
            >
              <span>튜토리얼</span>
              <ChevronRight size={20} />
            </button>
            <button
              type="button"
              className="menu-row"
              onClick={() => {
                setOpen(false);
                onGuests();
              }}
            >
              <span>모이식당 손님들</span>
              <ChevronRight size={20} />
            </button>
            <button type="button" className="menu-row" disabled>
              <span>만든 사람들</span>
              <span className="menu-soon">준비 중</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
