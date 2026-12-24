"use client";

import { useEffect, useRef, useState } from "react";
import type { MapProvider } from "@/features/signal-map/map-engine";
import { MapView } from "@/features/signal-map/map-view";
import type { VisibleCrossing } from "@/features/signal-map/crossing-data";
import { refreshNangokSignals } from "./actions";

const maxReads = 10;
const intervalMs = 7_000;

export function NangokLiveMap({
  initialRows,
  naverClientId = "",
  initialProvider = "maplibre",
}: {
  initialRows: VisibleCrossing[];
  naverClientId?: string;
  initialProvider?: MapProvider;
}) {
  const [rows, setRows] = useState(initialRows);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState(
    "조회 시작을 눌러 실시간 상태를 확인하세요.",
  );
  const [lastChange, setLastChange] = useState<string | null>(null);
  const monitor = useRef<AbortController | null>(null);

  useEffect(() => () => monitor.current?.abort(), []);

  function stop() {
    monitor.current?.abort();
    setMessage("조회 중지 · 마지막 관측은 시간이 지나면 지연으로 바뀝니다.");
    setRunning(false);
  }

  async function start() {
    if (monitor.current) return;
    const controller = new AbortController();
    monitor.current = controller;
    setRunning(true);
    setMessage("실시간 신호를 조회 중입니다.");
    let previous = rows;
    setLastChange(null);
    try {
      for (
        let count = 1;
        count <= maxReads && !controller.signal.aborted;
        count++
      ) {
        const result = await refreshNangokSignals();
        if (controller.signal.aborted) break;
        setRows(result.rows);
        if (result.issue) {
          setMessage(
            result.issue === "rate" || result.issue === "blocked"
              ? "T-DATA 호출 제한 · 조회를 중지했습니다."
              : `조회 중지 · ${result.issue}`,
          );
          break;
        }
        const changed =
          result.status === "normal" &&
          result.rows.some((row, index) => {
            const earlier = previous[index]?.reading.status;
            return (
              (earlier === "RED" || earlier === "GREEN") &&
              (row.reading.status === "RED" ||
                row.reading.status === "GREEN") &&
              earlier !== row.reading.status
            );
          });
        if (changed) {
          const names = result.rows
            .filter(
              (row, index) =>
                row.reading.status !== previous[index]?.reading.status,
            )
            .map(({ name }) => name);
          setLastChange(names.join(", "));
        }
        previous = result.rows;
        const time = result.rows[0]?.reading.observedAt;
        setMessage(
          `${count === maxReads ? "조회 완료" : "조회 중"} ${count}/${maxReads}회 · ${changed ? "상태 전환 확인 · " : ""}` +
            (time == null
              ? "유효한 전송 시각 없음"
              : `전송 ${new Date(time).toLocaleTimeString("ko-KR", { timeZone: "Asia/Seoul" })} KST`),
        );
        if (count < maxReads) {
          await new Promise<void>((resolve) => {
            const cancel = () => {
              window.clearTimeout(timer);
              resolve();
            };
            const timer = window.setTimeout(() => {
              controller.signal.removeEventListener("abort", cancel);
              resolve();
            }, intervalMs);
            controller.signal.addEventListener("abort", cancel, { once: true });
          });
        }
      }
    } catch {
      if (!controller.signal.aborted)
        setMessage("연결 오류 · 조회를 중지했습니다.");
    } finally {
      monitor.current = null;
      setRunning(false);
    }
  }

  return (
    <MapView
      allowDemo={false}
      naverClientId={naverClientId}
      initialProvider={initialProvider}
      localLive={{
        rows,
        controls: (
          <div className="local-live-controls">
            <button type="button" onClick={running ? stop : start}>
              {running ? "조회 중지" : "실시간 조회 시작"}
            </button>
            <p role="status">{message}</p>
            {lastChange && <p>마지막 상태 전환 · {lastChange}</p>}
            <p>방향 매핑 검증용 · 현장 신호등을 확인하세요.</p>
          </div>
        ),
      }}
    />
  );
}
