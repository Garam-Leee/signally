import "maplibre-gl/dist/maplibre-gl.css";
import "@/features/signal-map/map.css";
import { requireLocalDevelopment } from "../signals/actions";
import { loadNangokMarkers } from "./actions";
import { NangokLiveMap } from "./live-map";

export const dynamic = "force-dynamic";

export default async function NangokLivePage() {
  await requireLocalDevelopment();
  return <NangokLiveMap initialRows={await loadNangokMarkers()} />;
}
