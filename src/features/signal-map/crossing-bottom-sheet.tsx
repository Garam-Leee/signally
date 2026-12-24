import type { Ref } from "react";
import type {
  DataMode,
  DisplayReading,
  VisibleCrossing,
} from "./crossing-data";
import { SignalStatusBadge, statusLabel } from "./crossing-marker";
import { Icon } from "./icons";

export function CrossingBottomSheet({
  crossing,
  reading,
  mode,
  count,
  intersectionSnapshot,
  localLive,
  historicalSignal,
  close,
  sheetRef,
}: {
  crossing: VisibleCrossing | null;
  reading: DisplayReading | null;
  mode: DataMode;
  count: number;
  intersectionSnapshot?: boolean;
  localLive?: boolean;
  historicalSignal?: { observedAt: number; lines: readonly string[] };
  close: () => void;
  sheetRef: Ref<HTMLElement>;
}) {
  const expanded = Boolean(crossing && reading);
  return (
    <section
      ref={sheetRef}
      className="map-sheet"
      data-expanded={expanded}
      aria-label={
        expanded
          ? intersectionSnapshot
            ? "교차로 상세"
            : "횡단보도 신호 상세"
          : "지도 신호 요약"
      }
    >
      <span className="sheet-handle" aria-hidden="true" />
      {crossing && reading ? (
        <div className="sheet-detail">
          <div className="sheet-heading">
            <div>
              <p className="sheet-eyebrow">{crossing.intersection}</p>
              <h2>{crossing.name}</h2>
            </div>
            <button
              type="button"
              className="map-icon-button sheet-close"
              aria-label="상세 닫기"
              onClick={close}
            >
              <Icon name="close" className="size-5" />
            </button>
          </div>
          <div
            className={`sheet-reading signal-${reading.status.toLowerCase()}`}
          >
            <div className="sheet-reading-label">
              <SignalStatusBadge status={reading.status} />
              {reading.seconds !== null && reading.next && (
                <p>{statusLabel[reading.next]}까지</p>
              )}
            </div>
            {reading.seconds !== null && reading.next ? (
              <p className="sheet-count">
                {reading.estimated ? "약 " : ""}
                {reading.seconds}
                <span>초</span>
              </p>
            ) : (
              <p className="sheet-unavailable">정보 확인 중</p>
            )}
          </div>
          {historicalSignal && (
            <div className="text-sm">
              <p className="font-semibold">
                서울시 보행 신호 이력 ·{" "}
                {new Date(historicalSignal.observedAt).toLocaleString("ko-KR", {
                  timeZone: "Asia/Seoul",
                })}{" "}
                KST
              </p>
              <ul>
                {historicalSignal.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="sheet-meta">
            <span className="sheet-update">
              <Icon name="clock" className="size-3.5" />
              <span className="sr-only">마지막 갱신</span>
              {reading.observedAt === null
                ? "갱신 기록 없음"
                : new Date(reading.observedAt).toLocaleTimeString("ko-KR", {
                    timeZone: "Asia/Seoul",
                    hour12: false,
                  }) + " KST"}
            </span>
            <span className="sheet-source">
              {intersectionSnapshot
                ? "서울시 교차로 MAP"
                : mode === "DEMO"
                  ? "DEMO · 시뮬레이션"
                  : reading.estimated
                    ? "LIVE · 마지막 패킷 기반 추정"
                    : reading.status === "STALE"
                      ? "LIVE · 지연"
                      : reading.observedAt === null ||
                          reading.status === "UNAVAILABLE" ||
                          reading.status === "UNKNOWN"
                        ? "LIVE · 미제공"
                        : "LIVE · 실시간"}
            </span>
          </div>
        </div>
      ) : (
        <div className="sheet-summary">
          <div className="sheet-summary-heading">
            <span className="sheet-pin">
              <Icon name="pin" className="size-5" />
            </span>
            <div>
              <h2>
                {intersectionSnapshot
                  ? "반경 500m 교차로"
                  : mode === "DEMO"
                    ? "주변 횡단보도"
                    : "실시간 신호 정보"}
              </h2>
              <p>
                {intersectionSnapshot
                  ? `공개 CSV 위치 ${count}곳 · 실시간 신호 미검증`
                  : mode === "LIVE"
                    ? localLive
                      ? "난곡사거리 횡단보도 마커를 눌러 상태를 확인하세요."
                      : "실시간 데이터 연결 준비 중"
                    : count
                      ? `현재 지도에 데모 신호 ${count}개`
                      : "현재 지도에 데모 신호가 없어요"}
              </p>
            </div>
          </div>
          <div className="sheet-legend">
            {mode === "DEMO" && (
              <>
                <SignalStatusBadge status="RED" />
                <SignalStatusBadge status="GREEN" />
              </>
            )}
            <SignalStatusBadge status="UNKNOWN" />
          </div>
        </div>
      )}
    </section>
  );
}
