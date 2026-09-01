import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { FoodSpot } from "@/lib/spots";
import {
  AREA_LABEL,
  CAMPUS_CENTER,
  CAMPUS_POLYGON,
  LABEL_AT,
  MAP_BOUNDS,
  MAP_CENTER,
  MAP_DEFAULT_ZOOM,
  ROADS,
  ZONE_COLOR,
  ZONE_POLYGONS,
  type Area,
} from "@/lib/geo";
import { cn } from "@/lib/utils";

type Props = {
  spots: FoodSpot[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  pickMode: boolean;
  onPick?: (lat: number, lng: number) => void;
  filterArea: Area | "all";
  numbers?: Record<string, number>;
  className?: string;
};

export function FoodMap(props: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markersRef = useRef<import("leaflet").LayerGroup | null>(null);
  const pickRef = useRef(props.pickMode);
  const onPickRef = useRef(props.onPick);
  const [ready, setReady] = useState(0);
  pickRef.current = props.pickMode;
  onPickRef.current = props.onPick;

  useEffect(() => {
    let cancelled = false;
    let map: import("leaflet").Map | undefined;
    let clickHandler: ((e: import("leaflet").LeafletMouseEvent) => void) | undefined;

    (async () => {
      const L = await import("leaflet");
      if (cancelled || !hostRef.current) return;
      const el = hostRef.current;
      const leafletEl = el as HTMLElement & { _leaflet_id?: number };
      if (leafletEl._leaflet_id) {
        leafletEl._leaflet_id = undefined;
        el.replaceChildren();
      }

      map = L.map(el, {
        center: MAP_CENTER,
        zoom: MAP_DEFAULT_ZOOM,
        minZoom: 15,
        maxZoom: 19,
        zoomControl: false,
        attributionControl: true,
      });
      L.control.zoom({ position: "topleft" }).addTo(map);
      map.setMaxBounds(
        L.latLngBounds(
          [MAP_BOUNDS.south, MAP_BOUNDS.west],
          [MAP_BOUNDS.north, MAP_BOUNDS.east],
        ),
      );

      L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
        attribution: "&copy; OpenStreetMap &copy; CARTO",
        subdomains: "abcd",
        maxZoom: 19,
        crossOrigin: true,
      }).addTo(map);

      requestAnimationFrame(() => {
        map?.invalidateSize();
      });
      setTimeout(() => map?.invalidateSize(), 250);

      const campus = L.polygon(CAMPUS_POLYGON, {
        color: "#9db0d4",
        weight: 1.5,
        dashArray: "4 6",
        fillColor: "#e8eefc",
        fillOpacity: 0.55,
        interactive: false,
      }).addTo(map);
      campus.bindTooltip("淡江大學", {
        permanent: true,
        direction: "center",
        className: "map-label map-label-campus",
      });

      (Object.keys(ZONE_POLYGONS) as Area[]).forEach((area) => {
        ZONE_POLYGONS[area].forEach((ring) => {
          L.polygon(ring, {
            color: ZONE_COLOR[area],
            weight: 2,
            dashArray: "5 4",
            fillColor: ZONE_COLOR[area],
            fillOpacity: 0.22,
            interactive: false,
          }).addTo(map!);
        });
        L.tooltip({
          permanent: true,
          direction: "center",
          className: `map-label map-label-${area}`,
        })
          .setLatLng(LABEL_AT[area])
          .setContent(AREA_LABEL[area])
          .addTo(map!);
      });

      ROADS.forEach((road) => {
        L.polyline(road.line, {
          color: "#7aa3e8",
          weight: 3,
          opacity: 0.45,
          lineCap: "round",
          interactive: false,
        }).addTo(map!);
        if (road.name === "學府路") {
          const mid = road.line[Math.floor(road.line.length / 2)];
          L.tooltip({
            permanent: true,
            direction: "center",
            className: "map-label map-label-road",
          })
            .setLatLng(mid)
            .setContent(road.name)
            .addTo(map!);
        }
      });

      L.circleMarker(CAMPUS_CENTER, {
        radius: 4,
        color: "#1e4aa8",
        weight: 1,
        fillColor: "#fffdf4",
        fillOpacity: 1,
        interactive: false,
      }).addTo(map);

      markersRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      if (!cancelled) setReady((n) => n + 1);

      clickHandler = (e) => {
        if (!pickRef.current) return;
        onPickRef.current?.(e.latlng.lat, e.latlng.lng);
      };
      map.on("click", clickHandler);
    })();

    return () => {
      cancelled = true;
      if (map && clickHandler) map.off("click", clickHandler);
      map?.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = markersRef.current;
    if (!map || !group) return;
    let cancelled = false;
    (async () => {
      const L = await import("leaflet");
      if (cancelled) return;
      group.clearLayers();
      const visible = props.spots.filter((s) => props.filterArea === "all" || s.area === props.filterArea);
      visible.forEach((spot) => {
        const selected = spot.id === props.selectedId;
        const n = props.numbers?.[spot.id];
        const icon = L.divIcon({
          className: "",
          iconSize: [28, 28],
          iconAnchor: [14, 24],
          html: n
            ? `<span class="spot-num spot-pin-${spot.area}${selected ? " is-selected" : ""}">${n}</span>`
            : `<span class="spot-pin spot-pin-${spot.area}${selected ? " is-selected" : ""}"></span>`,
        });
        const marker = L.marker([spot.lat, spot.lng], { icon, zIndexOffset: selected ? 900 : 400 });
        marker.on("click", () => props.onSelect(spot.id));
        marker.bindTooltip(spot.name, { direction: "top", offset: [0, -10] });
        marker.addTo(group);
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [props.spots, props.selectedId, props.filterArea, props.onSelect, props.numbers, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const el = map.getContainer();
    el.classList.toggle("is-picking", props.pickMode);
  }, [props.pickMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !props.selectedId) return;
    const spot = props.spots.find((s) => s.id === props.selectedId);
    if (!spot) return;
    map.panTo([spot.lat, spot.lng], { animate: true });
  }, [props.selectedId, props.spots]);

  return (
    <div className={cn("relative h-full min-h-0", props.className)}>
      <div ref={hostRef} className="h-full w-full" />
      {props.pickMode ? (
        <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-center px-4">
          <p className="rounded-full border-2 border-accent bg-surface px-4 py-1.5 font-display text-sm font-bold text-ink shadow-sm">
            點地圖標出店的位置
          </p>
        </div>
      ) : null}
    </div>
  );
}
