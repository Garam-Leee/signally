"use server";

import { probeSignal } from "@/features/signals/td-data";
import { delayThresholdMs } from "@/features/signals/data";
import type {
  SignalReading,
  VisibleCrossing,
} from "@/features/signal-map/crossing-data";
import { requireLocalDevelopment } from "../signals/actions";

// Seoul T-GIS OA-23081, management junction 70. Coordinates converted
// from EPSG:5186; the T-DATA approach group controls the crossing on its right.
const crossings = [
  {
    id: "06-0000004494",
    name: "북측 횡단보도",
    location: [126.9145458, 37.48205021],
    group: "et",
  },
  {
    id: "06-0000004493",
    name: "동측 횡단보도",
    location: [126.91488401, 37.48189365],
    group: "st",
  },
  {
    id: "06-0000004489",
    name: "남측 횡단보도",
    location: [126.91451836, 37.48161365],
    group: "wt",
  },
  {
    id: "06-0000004490",
    name: "서측 횡단보도",
    location: [126.91429305, 37.48178426],
    group: "nt",
  },
] satisfies (Omit<VisibleCrossing, "intersection" | "reading"> & {
  group: string;
})[];

function markerRows(
  signal: Awaited<ReturnType<typeof probeSignal>>["signal"],
): VisibleCrossing[] {
  return crossings.map(({ group, ...crossing }) => {
    const raw = signal?.readings.find(({ code }) => code === group)?.rawState;
    const status: SignalReading["status"] =
      raw === "stop-And-Remain"
        ? "RED"
        : raw === "permissive-Movement-Allowed" ||
            raw === "protected-Movement-Allowed"
          ? "GREEN"
          : "UNKNOWN";
    const observedAt = signal?.timestamp ?? null;
    return {
      ...crossing,
      intersection: "난곡사거리",
      reading: {
        status,
        observedAt,
        validUntil: observedAt === null ? null : observedAt + delayThresholdMs,
      },
    };
  });
}

export async function loadNangokMarkers() {
  await requireLocalDevelopment();
  return markerRows(null);
}

export async function refreshNangokSignals() {
  await requireLocalDevelopment();
  const { signal, issue } = await probeSignal("3107");
  return { rows: markerRows(signal), issue, status: signal?.status };
}
