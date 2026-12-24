import "maplibre-gl/dist/maplibre-gl.css";
import "@/features/signal-map/map.css";
import { MapView } from "@/features/signal-map/map-view";

export default async function Home() {
  const pages = process.env.SIGNALLY_PAGES === "1";
  const naverClientId = pages
    ? ""
    : (process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID?.trim() ?? "");
  const initialProvider =
    naverClientId && process.env.SIGNALLY_MAP_PROVIDER === "naver"
      ? "naver"
      : "maplibre";
  if (!pages && process.env.NODE_ENV === "development") {
    const [{ NangokLiveMap }, { loadNangokMarkers }] = await Promise.all([
      import("./dev/nangok-live/live-map"),
      import("./dev/nangok-live/actions"),
    ]);
    return (
      <NangokLiveMap
        initialRows={await loadNangokMarkers()}
        naverClientId={naverClientId}
        initialProvider={initialProvider}
      />
    );
  }

  return (
    <MapView
      allowDemo={false}
      naverClientId={naverClientId}
      initialProvider={initialProvider}
    />
  );
}
