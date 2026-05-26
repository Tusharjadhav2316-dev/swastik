"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet's default icon path issues in Next.js
const customIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

interface MapViewProps {
  lat: number;
  lon: number;
  label: string;
  zoom?: number;
}

export default function MapView({ lat, lon, label, zoom = 12 }: MapViewProps) {
  // Ensure we have valid coordinates
  const position: [number, number] = [lat || 0, lon || 0];

  return (
    <div className="w-full h-full relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
      <MapContainer 
        center={position} 
        zoom={zoom} 
        style={{ width: "100%", height: "100%", background: "#06060c" }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <Marker position={position} icon={customIcon}>
          <Popup className="custom-dark-popup">
            <div className="bg-[#0d0d14] text-cyan-400 font-mono text-xs p-2 rounded-md border border-cyan-500/30 uppercase tracking-widest text-center">
              {label}
            </div>
          </Popup>
        </Marker>
      </MapContainer>
      
      {/* CSS overrides for popup styling since standard CSS can't target Leaflet internals easily */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-popup-content-wrapper, .leaflet-popup-tip {
          background: #0d0d14 !important;
          border: 1px solid rgba(0, 212, 255, 0.3);
          box-shadow: 0 10px 30px rgba(0,0,0,0.8);
        }
        .leaflet-popup-content { margin: 8px 12px; }
        .leaflet-container a.leaflet-popup-close-button { color: #00d4ff; }
      `}} />
    </div>
  );
}
