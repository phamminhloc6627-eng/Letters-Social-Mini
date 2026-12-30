import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769]; // [longitude, latitude]

function MapView({ onLocationChange, focusLocation = null }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const initialFocusRef = useRef(focusLocation);
  const rawToken = (import.meta.env.VITE_MAPBOX_TOKEN || "").trim();
  const hasValidToken = Boolean(
    rawToken && !rawToken.includes("DAN_TOKEN_PUBLIC_CUA_BAN")
  );

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!hasValidToken || !containerRef.current) return;

    const initialFocus = initialFocusRef.current;
    const initialCenter = initialFocus
      ? [initialFocus.lng, initialFocus.lat]
      : HCM;

    const map = new mapboxgl.Map({
      accessToken: rawToken,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: initialCenter,
      zoom: initialFocus ? 14 : 11,
    });
    mapRef.current = map;

    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(initialCenter)
      .addTo(map);
    markerRef.current = marker;

    const geocoder = new MapboxGeocoder({
      accessToken: rawToken,
      mapboxgl,
      marker: false,
      placeholder: "Tìm địa điểm...",
    });
    map.addControl(geocoder, "top-left");

    function handleGeocoderResult(event) {
      const [lng, lat] = event.result.center;
      const placeName = event.result.place_name || "";
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat, placeName });
    }

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat, placeName: "" });
    }

    geocoder.on("result", handleGeocoderResult);
    map.on("click", selectPoint);

    return () => {
      geocoder.off("result", handleGeocoderResult);
      map.off("click", selectPoint);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [hasValidToken, rawToken]);

  useEffect(() => {
    if (!focusLocation || !mapRef.current || !markerRef.current) return;
    const coords = [focusLocation.lng, focusLocation.lat];
    markerRef.current.setLngLat(coords);
    mapRef.current.flyTo({ center: coords, zoom: 14, essential: true });
  }, [focusLocation]);

  if (!hasValidToken) {
    return (
      <div role="alert" className="map-token-alert">
        <strong>Chưa cấu hình VITE_MAPBOX_TOKEN.</strong>
        <p>
          Tạo file <code>.env.local</code> ngay trong thư mục{" "}
          <code>letters-social</code> (cùng cấp <code>package.json</code>), thêm
          dòng <code>VITE_MAPBOX_TOKEN=pk.TOKEN_PUBLIC_CUA_BAN</code> rồi khởi
          động lại <code>npm run dev</code>.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
