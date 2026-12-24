import "maplibre-gl/dist/maplibre-gl.css";
import "@/features/signal-map/map.css";
import { MapView } from "@/features/signal-map/map-view";
import type { VisibleCrossing } from "@/features/signal-map/crossing-data";
import { requireLocalDevelopment } from "../signals/actions";

export const dynamic = "force-dynamic";

// 서울시 T-DATA 10144, 2026-10-20 CSV. 난곡사거리 반경 500m.
const points = [
  ["3107 / 3701", "난곡사거리", 126.9145912, 37.4818388],
  ["3171", "서주한의원", 126.9144194, 37.4826773],
  ["3170", "난곡평화교회", 126.9142296, 37.4835648],
  ["23315", "제이타워웨딩(연등)1", 126.9122829, 37.4814301],
  ["197", "난우지구대", 126.9149363, 37.4797112],
  ["3315", "제이타워웨딩", 126.9109881, 37.4811908],
  ["999", "호림박물관입구", 126.9182541, 37.4824886],
  ["1301", "신사동주민센터앞", 126.9139674, 37.4848622],
  ["33315", "제이타워웨딩(연등)2", 126.909805, 37.4809917],
  ["10", "난곡우체국앞", 126.9153603, 37.4777135],
  ["20010", "난곡우체국앞(연등)", 126.916527, 37.4778807],
] as const;

const snapshot: VisibleCrossing[] = points.map(([id, name, lng, lat]) => ({
  id,
  name,
  intersection: `교차로 ID ${id}`,
  location: [lng, lat],
  reading: { status: "UNKNOWN", observedAt: null, validUntil: null },
}));

// T-DATA 10382의 2026-12-22 이력에서 ID별로 보행 값이 처음 확인된 행.
const historicalSignals = {
  "3107 / 3701": {
    observedAt: 1797865560429,
    lines: [
      "3107 · 북·남 보행 정지 (잔여 원본 73)",
      "3107 · 동·서 보행 정지 (잔여 원본 733)",
    ],
  },
  "3171": {
    observedAt: 1797865561166,
    lines: ["동쪽 보행 정지 (잔여 원본 789)"],
  },
  "3170": {
    observedAt: 1797865200758,
    lines: ["서쪽 보행 정지 (잔여 원본 3)"],
  },
  "23315": {
    observedAt: 1797865260415,
    lines: ["서쪽 보행 정지 (잔여 원본 117)"],
  },
  "197": {
    observedAt: 1797865260799,
    lines: ["서쪽 보행 정지 (잔여 원본 36001)"],
  },
  "3315": {
    observedAt: 1797865200333,
    lines: ["북쪽 보행 정지 (잔여 원본 717)"],
  },
  "999": {
    observedAt: 1797879130488,
    lines: ["북쪽 보행 정지 (잔여 원본 187)"],
  },
  "1301": {
    observedAt: 1797865201783,
    lines: ["동·서·남·북 보행 허용 (잔여 원본 113)"],
  },
  "33315": {
    observedAt: 1797865440191,
    lines: ["남쪽 보행 허용 (잔여 원본 291)", "서쪽 보행 정지 (잔여 원본 421)"],
  },
};

export default async function IntersectionLocationsPage() {
  await requireLocalDevelopment();
  return (
    <MapView
      allowDemo={false}
      naverClientId=""
      initialProvider="maplibre"
      intersectionSnapshot={snapshot}
      historicalSignals={historicalSignals}
    />
  );
}
