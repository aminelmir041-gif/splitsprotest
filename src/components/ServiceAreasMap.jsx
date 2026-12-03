import { Link } from "react-router-dom";
import { MapContainer, Circle, CircleMarker, Tooltip, useMap } from "react-leaflet";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, MapPin } from "lucide-react";
import "leaflet/dist/leaflet.css";

const GOLD = "#C8A46A";
const BLACK = "#0B0B0B";
const BASE = { name: "Bass Hill", pos: [-33.9018, 150.9905] };
const SERVICE_AREA = {
  name: "Sydney Metropolitan Service Area",
  center: [-33.91, 150.99],
  radius: 48000,
};

// OpenFreeMap provides a public vector basemap for websites, without relying on
// the volunteer OpenStreetMap raster tile servers. Load it only with the map.
const VectorBasemap = () => {
  const map = useMap();
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let cancelled = false;
    let layer;
    let gl;
    const timeout = window.setTimeout(() => {
      if (!cancelled) setStatus("failed");
    }, 20000);

    Promise.all([
      import("@maplibre/maplibre-gl-leaflet"),
      import("maplibre-gl/dist/maplibre-gl.css"),
    ]).then(([{ maplibreGL }]) => {
      if (cancelled) return;
      layer = maplibreGL({
        style: "https://tiles.openfreemap.org/styles/positron",
        attributionControl: {
          customAttribution: '<a href="https://openfreemap.org/">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        },
      });
      layer.addTo(map);
      gl = layer.getMaplibreMap();
      gl.once("load", () => {
        window.clearTimeout(timeout);
        if (!cancelled) setStatus("ready");
      });
    }).catch(() => {
      window.clearTimeout(timeout);
      if (!cancelled) setStatus("failed");
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      if (layer && gl && map.hasLayer(layer)) map.removeLayer(layer);
    };
  }, [map]);

  return status === "failed" ? (
    <div
      role="status"
      style={{ position: "absolute", zIndex: 650, left: "50%", bottom: 28, transform: "translateX(-50%)", width: "max-content", maxWidth: "85%" }}
      className="rounded-lg bg-white px-4 py-3 text-center text-sm shadow-lg"
    >
      The map is temporarily unavailable.{" "}
      <a className="underline" href="https://www.google.com/maps/search/?api=1&query=Bass+Hill+NSW+Australia" target="_blank" rel="noopener noreferrer">View Bass Hill on Google Maps</a>
    </div>
  ) : null;
};

export const ServiceAreasMap = () => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
    data-testid="service-map-wrap"
  >
    <div className="overflow-hidden rounded-2xl border border-[#E5E5EA] shadow-[0_16px_50px_rgba(11,11,11,0.10)]">
      <MapContainer
        center={[-33.91, 150.99]}
        zoom={9}
        scrollWheelZoom={false}
        className="h-[390px] w-full sm:h-[460px] md:h-[540px]"
        data-testid="service-map"
        style={{ background: "#F0EBE1" }}
      >
        <VectorBasemap />

        <Circle
          center={SERVICE_AREA.center}
          radius={SERVICE_AREA.radius}
          pathOptions={{
            color: GOLD,
            weight: 3,
            fillColor: GOLD,
            fillOpacity: 0.12,
          }}
          data-testid="map-service-area"
        >
          <Tooltip direction="top" opacity={1} sticky className="sp-map-tip">
            <span className="block font-semibold">{SERVICE_AREA.name}</span>
            <span className="block text-[11px] opacity-70">Approximate SplitsPro coverage</span>
          </Tooltip>
        </Circle>

        <CircleMarker
          center={BASE.pos}
          radius={10}
          pathOptions={{ color: GOLD, weight: 3, fillColor: BLACK, fillOpacity: 1 }}
          data-testid="map-marker-base"
        >
          <Tooltip direction="top" offset={[0, -8]} opacity={1} permanent className="sp-map-tip sp-map-tip-hq">
            <span className="block font-semibold">SplitsPro</span>
            <span className="block text-[11px] opacity-80">Bass Hill base</span>
          </Tooltip>
        </CircleMarker>
      </MapContainer>
    </div>

    <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-[#6E6E73]">
        <MapPin className="mr-1 inline h-4 w-4 text-[#C8A46A]" />
        One gold area shows our approximate Sydney service coverage. We regularly travel beyond it too.
      </p>
      <Link
        to="/contact"
        data-testid="check-suburb-btn"
        className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0B0B0B] px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-[#F8F7F5] border border-[#C8A46A]/50 transition-all duration-300 hover:border-[#C8A46A] hover:text-[#E4CFA6] hover:-translate-y-[2px] sm:w-auto"
      >
        Check Availability <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
  </motion.div>
);

export default ServiceAreasMap;
