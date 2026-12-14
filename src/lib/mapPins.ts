import type { Map as LeafletMap, Marker } from "leaflet";
import type { Destination } from "@/types/krung";

// Icons use only local paths. Destination text is assigned as text, never HTML.
const symbols = {
  heritage: "M2 9L12 3L22 9ZM5 12V18M12 12V18M19 12V18M2 21H22",
  nature: "M20 3C20 7 3 2 4 14C5 23 23 23 20 3ZM3 22L15 10",
  cuisine: "M4 3V9Q4 13 8 13Q12 13 12 9V3M8 3V21M20 21V3Q15 6 16 14H20",
  lifestyle: "M3 7H17V14A5 5 0 0 1 12 19H8A5 5 0 0 1 3 14ZM17 8H19A3 3 0 0 1 19 14H17M7 2V4M12 2V4",
};

export function buildPins(
  L: typeof import("leaflet"),
  map: LeafletMap,
  places: Destination[],
  day: boolean,
  selected: () => number | undefined,
  choose: (id: number) => void,
) {
  const layer = L.layerGroup().addTo(map);
  const markers = new Map<number, Marker>();
  const clusters = new Map<Marker, Destination[]>();
  const pos = (d: Destination) => L.latLng(d.point!.lat, d.point!.lng);
  const active = () => {
    clusters.forEach((members, marker) => {
      marker.getElement()?.classList.toggle("chosen", members.some(d => d.id === selected()));
    });
    markers.forEach((marker, id) => {
      const chosen = id === selected();
      marker.getElement()?.classList.toggle("chosen", chosen);
      marker.getElement()?.setAttribute("aria-pressed", String(chosen));
      marker.setZIndexOffset(chosen ? 500 : 0);
    });
  };
  function draw() {
    layer.clearLayers();
    markers.clear();
    clusters.clear();
    const groups: { center: import("leaflet").Point; members: Destination[] }[] = [];
    places.forEach((d) => {
      const center = map.project(pos(d));
      const group = groups.find((g) => g.center.distanceTo(center) < 44);
      if (group) group.members.push(d);
      else groups.push({ center, members: [d] });
    });
    for (const { members } of groups) {
      if (members.length > 1 && map.getZoom() < map.getMaxZoom()) {
        const bounds = L.latLngBounds(members.map(pos));
        const title = "Phóng to nhóm " + members.length + " điểm đến";
        const cluster = L.marker(bounds.getCenter(), {
          title,
          icon: L.divIcon({
            className: "pin-group",
            html: "<b>" + members.length + "</b>",
            iconSize: [42, 42],
          }),
        }).addTo(layer);
        cluster.getElement()?.setAttribute("aria-label", title);
        clusters.set(cluster, members);
        cluster.on("click", () =>
          map.setView(
            bounds.getCenter(),
            Math.min(
              map.getMaxZoom(),
              Math.max(map.getZoom() + 1, map.getBoundsZoom(bounds, false, L.point(64, 64))),
            ),
          ),
        );
        continue;
      }
      members.forEach((d, i) => {
        const kind = d.categoryKey;
        const html = day
          ? String(places.indexOf(d) + 1)
          : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
            (symbols[kind] || symbols.heritage) +
            '"/></svg>';
        let location = pos(d);
        if (members.length > 1) {
          const a = (2 * Math.PI * i) / members.length,
            r = Math.max(30, 8 * members.length);
          location = map.unproject(
            map.project(location).add(L.point(Math.sin(a) * r, Math.cos(a) * r)),
          );
          L.polyline([pos(d), location], { color: "#59483e", weight: 1 }).addTo(layer);
        }
        const marker = L.marker(location, {
          title: d.name,
          icon: L.divIcon({
            className: "travel-pin kind-" + kind,
            html: "<span>" + html + "</span>",
            iconSize: [34, 34],
          }),
        }).addTo(layer);
        marker.getElement()?.setAttribute("aria-label", d.name);
        marker.on("click", () => {
          choose(d.id);
          map.panTo(location, {animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches});
        });
        markers.set(d.id, marker);
      });
    }
    active();
  }
  map.on("zoomend", draw);
  draw();
  return {
    highlight: active,
    focus(id: number) {
      const d = places.find((d) => d.id === id);
      if (!d) return;
      let zoom = map.getZoom();
      while (
        zoom < map.getMaxZoom() &&
        places.some(
          (other) =>
            other.id !== id &&
            map.project(pos(other), zoom).distanceTo(map.project(pos(d), zoom)) < 45,
        )
      )
        zoom++;
      map.setView(pos(d), Math.min(map.getMaxZoom(), zoom), {
        animate: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
    },
  };
}
