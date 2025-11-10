import * as React from "react";
import {useEffect, useMemo, useRef, useState} from "react";
import Map, {Source, Layer, GeolocateControl, NavigationControl} from "react-map-gl/mapbox";
import type {CircleLayer, SymbolLayer} from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

type TrackMsg =
  | { type: "position"; data: PositionPayload }          // อัพเดตเดี่ยว
  | { type: "positions"; data: PositionPayload[] };      // อัพเดตเป็นชุด

type PositionPayload = {
  id: string;
  lon: number;  // longitude
  lat: number;  // latitude
  heading?: number; // องศาทิศทาง (0..360) ถ้ามี
  speed?: number;   // m/s หรือ km/h ตามระบบคุณ
  ts?: number;      // timestamp (ms)
};

type LiveEntity = PositionPayload & {
  lastTs: number;
};

const MAPBOX_TOKEN = "pk.eyJ1Ijoic2FtdWlpNzIiLCJhIjoiY2xwa2o5bDM2MDB0ejJpanYwempqdG1wciJ9.4H7rt3IlNqycyNxfqNwrSw";
const WS_URL = "wss://example.com/realtime"; // เปลี่ยนเป็น endpoint จริงของคุณ

export default function App() {
  // เก็บสถานะของออบเจ็กต์ที่กำลังวิ่งอยู่ (id -> live entity)
  const [entities, setEntities] = useState<Record<string, LiveEntity>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // websocket ref เพื่อจัดการ connect/disconnect
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<number | null>(null);
  const reconnectAttempt = useRef(0);

  // --- Connect WebSocket & handle messages ---
  useEffect(() => {
    connectWS();

    function connectWS() {
      // ป้องกันเปิดซ้ำ
      if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
        return;
      }

      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        reconnectAttempt.current = 0;
        // ถ้าต้อง auth: ws.send(JSON.stringify({type: 'auth', token: '...'}))
      };

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data) as TrackMsg;
          if (msg.type === "position") {
            upsertPositions([msg.data]);
          } else if (msg.type === "positions") {
            upsertPositions(msg.data);
          }
        } catch {
          // ignore malformed frames
        }
      };

      ws.onclose = () => scheduleReconnect();
      ws.onerror = () => {
        try { ws.close(); } catch {}
        scheduleReconnect();
      };
    }

    function scheduleReconnect() {
      if (reconnectTimer.current) return;
      const delay = Math.min(30000, 1000 * Math.pow(2, reconnectAttempt.current++)); // exponential backoff สูงสุด 30s
      reconnectTimer.current = window.setTimeout(() => {
        reconnectTimer.current = null;
        connectWS();
      }, delay) as unknown as number;
    }

    function upsertPositions(list: PositionPayload[]) {
      setEntities(prev => {
        const copy = {...prev};
        const now = Date.now();
        for (const p of list) {
          copy[p.id] = {
            ...copy[p.id],
            ...p,
            lastTs: p.ts ?? now
          };
        }
        return copy;
      });
    }

    // cleanup
    return () => {
      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
        reconnectTimer.current = null;
      }
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, []);

  // --- สร้าง GeoJSON FeatureCollection สำหรับทั้งหมด ---
  const pointsGeoJSON = useMemo(() => {
    const features = Object.values(entities).map(e => ({
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [e.lon, e.lat] as [number, number]
      },
      properties: {
        id: e.id,
        heading: e.heading ?? 0,
        speed: e.speed ?? null,
        selected: selectedId === e.id ? 1 : 0
      }
    }));
    return {
      type: "FeatureCollection",
      features
    } as const;
  }, [entities, selectedId]);

  // --- style layers ---
  const circleLayer: CircleLayer = {
    id: "entities-circle",
    type: "circle",
    source: "entities",
    paint: {
      // ขนาด/สี แยก selected vs unselected
      "circle-radius": [
        "case",
        ["==", ["get", "selected"], 1],
        8,
        6
      ],
      "circle-stroke-width": [
        "case",
        ["==", ["get", "selected"], 1],
        3,
        1
      ],
      "circle-stroke-color": "#000000",
      "circle-color": [
        "case",
        ["==", ["get", "selected"], 1],
        "#ffffff",
        "#3bb2d0"
      ],
      "circle-opacity": 0.9
    }
  };

  const labelLayer: SymbolLayer = {
    id: "entities-label",
    type: "symbol",
    source: "entities",
    layout: {
      "text-field": ["get", "id"],
      "text-size": 12,
      "text-offset": [0, 1.2],
      "text-anchor": "top"
    },
    paint: {
      "text-color": "#111111",
      "text-halo-color": "#ffffff",
      "text-halo-width": 1.2
    }
  };

  // --- helper: fit bounds เมื่อมีจุดแรก ๆ เข้ามา (ครั้งเดียว) ---
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const didFitOnce = useRef(false);
  useEffect(() => {
    if (didFitOnce.current) return;
    const vals = Object.values(entities);
    if (vals.length < 1) return;
    // ถ้ามีแค่จุดเดียว ให้บินไปจุดนั้น
    if (vals.length === 1) {
      const e = vals[0];
      mapRef.current?.flyTo({center: [e.lon, e.lat], zoom: 14, essential: true});
      didFitOnce.current = true;
      return;
    }
    // หลายจุด: fitBounds
    const lons = vals.map(v => v.lon);
    const lats = vals.map(v => v.lat);
    const minLon = Math.min(...lons);
    const maxLon = Math.max(...lons);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    mapRef.current?.fitBounds([[minLon, minLat], [maxLon, maxLat]], {padding: 60, animate: true});
    didFitOnce.current = true;
  }, [entities]);

  // --- คลิกเลือกจุด: ใช้ event ของแผนที่ + queryRenderedFeatures ---
  const onMapClick = React.useCallback((e: mapboxgl.MapMouseEvent & mapboxgl.EventData) => {
    const map = mapRef.current;
    if (!map) return;
    const features = map.queryRenderedFeatures(e.point, {
      layers: ["entities-circle", "entities-label"]
    });
    if (features.length) {
      const f = features[0];
      const id = (f.properties?.id as string) || null;
      setSelectedId(id);
    } else {
      setSelectedId(null);
    }
  }, []);

  return (
    <Map
      ref={(inst) => { mapRef.current = (inst as any)?.getMap?.() ?? null; }}
      mapboxAccessToken={MAPBOX_TOKEN}
      initialViewState={{longitude: 100.5018, latitude: 13.7563, zoom: 5}} // Thailand default
      mapStyle="mapbox://styles/mapbox/streets-v12"
      onClick={onMapClick}
      style={{width: "100%", height: "100vh"}}
    >
      <NavigationControl position="top-left" />
      <GeolocateControl
        position="top-left"
        trackUserLocation
        showUserLocation
        fitBoundsOptions={{maxZoom: 15}}
        onError={(e) => console.warn("Geolocate error", e)}
      />

      <Source id="entities" type="geojson" data={pointsGeoJSON}>
        <Layer {...circleLayer} />
        <Layer {...labelLayer} />
      </Source>
    </Map>
  );
}
