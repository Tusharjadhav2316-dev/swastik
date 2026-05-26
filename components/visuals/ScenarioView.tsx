/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { Volume2, VolumeX, ShieldAlert, TrendingUp, TrendingDown, Info, Globe, AlertTriangle } from "lucide-react";

export interface Highlight {
  country: string;
  lat: number;
  lon: number;
  color: string;
  label: string;
}

export interface Arc {
  fromLat: number;
  fromLon: number;
  toLat: number;
  toLon: number;
  label: string;
  color: string;
}

export interface AffectedAsset {
  symbol: string;
  direction: "up" | "down" | string;
  explanation: string;
}

export interface ScenarioData {
  analysis: string;
  severity: number;
  highlights: Highlight[];
  arcs: Arc[];
  affectedAssets: AffectedAsset[];
  keyFacts: string[];
  entity_a: string;
  entity_b: string;
  scenario_type: string;
}

interface ScenarioViewProps {
  data: ScenarioData;
}

// ISO numeric ID → country name (subset covering major countries)
const COUNTRY_NAMES: Record<string, string> = {
  "004": "Afghanistan", "008": "Albania", "012": "Algeria", "024": "Angola",
  "032": "Argentina", "036": "Australia", "040": "Austria", "050": "Bangladesh",
  "056": "Belgium", "064": "Bhutan", "068": "Bolivia", "076": "Brazil",
  "104": "Myanmar", "112": "Belarus", "116": "Cambodia", "120": "Cameroon",
  "124": "Canada", "144": "Sri Lanka", "148": "Chad", "152": "Chile",
  "156": "China", "170": "Colombia", "180": "Congo", "188": "Costa Rica",
  "192": "Cuba", "196": "Cyprus", "203": "Czech Republic", "208": "Denmark",
  "218": "Ecuador", "818": "Egypt", "222": "El Salvador", "231": "Ethiopia",
  "246": "Finland", "250": "France", "262": "Djibouti", "276": "Germany",
  "288": "Ghana", "300": "Greece", "320": "Guatemala", "324": "Guinea",
  "332": "Haiti", "340": "Honduras", "348": "Hungary", "352": "Iceland",
  "356": "India", "360": "Indonesia", "364": "Iran", "368": "Iraq",
  "372": "Ireland", "376": "Israel", "380": "Italy", "388": "Jamaica",
  "392": "Japan", "400": "Jordan", "404": "Kenya", "408": "North Korea",
  "410": "South Korea", "414": "Kuwait", "418": "Laos", "422": "Lebanon",
  "430": "Liberia", "434": "Libya", "440": "Lithuania", "442": "Luxembourg",
  "450": "Madagascar", "454": "Malawi", "458": "Malaysia", "466": "Mali",
  "484": "Mexico", "496": "Mongolia", "504": "Morocco", "508": "Mozambique",
  "516": "Namibia", "524": "Nepal", "528": "Netherlands", "554": "New Zealand",
  "558": "Nicaragua", "562": "Niger", "566": "Nigeria", "578": "Norway",
  "586": "Pakistan", "591": "Panama", "598": "Papua New Guinea", "600": "Paraguay",
  "604": "Peru", "608": "Philippines", "616": "Poland", "620": "Portugal",
  "634": "Qatar", "642": "Romania", "643": "Russia", "646": "Rwanda",
  "682": "Saudi Arabia", "686": "Senegal", "694": "Sierra Leone",
  "702": "Singapore", "703": "Slovakia", "704": "Vietnam", "706": "Somalia",
  "710": "South Africa", "716": "Zimbabwe", "724": "Spain", "729": "Sudan",
  "740": "Suriname", "752": "Sweden", "756": "Switzerland", "760": "Syria",
  "764": "Thailand", "768": "Togo", "780": "Trinidad", "788": "Tunisia",
  "792": "Turkey", "800": "Uganda", "804": "Ukraine", "784": "UAE",
  "826": "United Kingdom", "834": "Tanzania", "840": "United States",
  "854": "Burkina Faso", "858": "Uruguay", "860": "Uzbekistan",
  "862": "Venezuela", "887": "Yemen", "894": "Zambia",
};

export default function ScenarioView({ data }: ScenarioViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeInstanceRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const [GlobeModule, setGlobeModule] = useState<any>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string>("");
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  // Dynamically load Globe to avoid SSR issues
  useEffect(() => {
    import("globe.gl").then((mod) => {
      setGlobeModule(() => mod.default);
    });
  }, []);

  // Stop audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // TTS Narrator Play/Pause
  const toggleSpeech = async () => {
    if (isPlayingAudio) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlayingAudio(false);
      return;
    }

    if (audioRef.current) {
      audioRef.current.play().catch((err) => console.error("Audio resume error:", err));
      setIsPlayingAudio(true);
      return;
    }

    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: data.analysis }),
      });
      const ttsData = await res.json();
      
      if (ttsData.audioChunks && ttsData.audioChunks[0]) {
        const audio = new Audio(`data:audio/wav;base64,${ttsData.audioChunks[0]}`);
        audioRef.current = audio;
        audio.onended = () => {
          setIsPlayingAudio(false);
          audioRef.current = null;
        };
        audio.play().catch((e) => {
          console.error("Audio play failed:", e);
          setIsPlayingAudio(false);
        });
        setIsPlayingAudio(true);
      }
    } catch (e) {
      console.error("TTS fetch failed for scenario:", e);
    }
  };

  // Memoize scenario highlights and rings data
  const highlights = useMemo(() => data.highlights || [], [data.highlights]);
  const arcs = useMemo(() => data.arcs || [], [data.arcs]);
  const ringsData = useMemo(() => {
    return highlights.map((h) => ({
      lat: h.lat,
      lng: h.lon,
      color: h.color,
      maxRadius: 8,
      propagationSpeed: 2,
    }));
  }, [highlights]);

  // Normalize polygon helper color
  const getPolygonColor = useCallback((d: any) => {
    const name = COUNTRY_NAMES[d.id];
    if (!name) return "rgba(0, 0, 0, 0)";
    const match = highlights.find((h) => h.country.toLowerCase() === name.toLowerCase());
    if (match) {
      if (match.color.startsWith("#")) {
        return `${match.color}50`; // Hex transparent
      }
      return match.color; // Standard color string
    }
    return "rgba(0, 0, 0, 0)";
  }, [highlights]);

  const getPolygonStrokeColor = useCallback((d: any) => {
    const name = COUNTRY_NAMES[d.id];
    if (!name) return "rgba(0, 212, 255, 0.12)";
    const match = highlights.find((h) => h.country.toLowerCase() === name.toLowerCase());
    return match ? match.color : "rgba(0, 212, 255, 0.12)";
  }, [highlights]);

  useEffect(() => {
    if (!GlobeModule || !containerRef.current) return;

    if (!globeInstanceRef.current) {
      const globe = GlobeModule()(containerRef.current)
        .globeImageUrl("//unpkg.com/three-globe/example/img/earth-dark.jpg")
        .bumpImageUrl("//unpkg.com/three-globe/example/img/earth-topology.png")
        .backgroundImageUrl("//unpkg.com/three-globe/example/img/night-sky.png")
        .showAtmosphere(true)
        .atmosphereColor("#00d4ff")
        .atmosphereAltitude(0.18);

      globe.controls().autoRotate = true;
      globe.controls().autoRotateSpeed = 0.3; // 0.3 RPM
      globe.controls().enableZoom = true;

      containerRef.current.addEventListener("mouseenter", () => {
        globe.controls().autoRotate = false;
      });
      containerRef.current.addEventListener("mouseleave", () => {
        globe.controls().autoRotate = true;
        setHoveredCountry("");
      });

      // Point settings
      globe
        .pointLat("lat")
        .pointLng("lon")
        .pointRadius(0.5)
        .pointAltitude(0.04)
        .pointColor("color")
        .pointLabel((d: any) => `
          <div style="background: rgba(0,0,0,0.9); padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(0,212,255,0.3); font-family: monospace; font-size: 11px;">
            <div style="color: ${d.color || '#00d4ff'}; font-weight: bold; margin-bottom: 4px;">${d.country}</div>
            <div style="color: #fff;">${d.label}</div>
          </div>
        `);

      // Arc settings
      globe
        .arcStartLat("fromLat")
        .arcStartLng("fromLon")
        .arcEndLat("toLat")
        .arcEndLng("toLon")
        .arcColor("color")
        .arcLabel("label")
        .arcDashLength(0.4)
        .arcDashGap(0.2)
        .arcDashAnimateTime(2000) // 2-second timing
        .arcAltitudeAutoScale(0.3); // Altitude auto-scaling 0.3

      // Ring settings for pulses
      globe
        .ringColor("color")
        .ringMaxRadius("maxRadius")
        .ringPropagationSpeed("propagationSpeed")
        .ringRepeatPeriod(2000);

      // Country polygons
      fetch("//unpkg.com/world-atlas/countries-110m.json")
        .then((res) => res.json())
        .then(async (countriesData) => {
          const topojsonModule = await import("topojson-client");
          const features = (topojsonModule as any).feature(
            countriesData,
            countriesData.objects.countries
          ).features;

          globe
            .polygonsData(features)
            .polygonCapColor(getPolygonColor)
            .polygonSideColor(() => "rgba(0, 212, 255, 0.05)")
            .polygonStrokeColor(getPolygonStrokeColor)
            .polygonLabel((d: any) => {
              const name = COUNTRY_NAMES[d.id] || `Region ${d.id}`;
              return `
                <div style="background: rgba(0,0,0,0.9); padding: 6px 10px; border-radius: 6px; border: 1px solid rgba(0,212,255,0.4); font-family: monospace; font-size: 12px; color: #00d4ff;">
                  ${name}
                </div>
              `;
            })
            .onPolygonHover((hoverD: any) => {
              globe.polygonCapColor((d: any) =>
                d === hoverD ? "rgba(0, 212, 255, 0.25)" : getPolygonColor(d)
              );
              if (hoverD) {
                const name = COUNTRY_NAMES[hoverD.id] || "";
                setHoveredCountry(name);
              } else {
                setHoveredCountry("");
              }
            });
        })
        .catch((err) => console.error("Failed to load country polygons:", err));

      globeInstanceRef.current = globe;
    }

    // Update Globe coordinates and camera perspective on load
    if (globeInstanceRef.current) {
      const points = highlights.map((h) => ({
        lat: h.lat,
        lon: h.lon,
        color: h.color,
        country: h.country,
        label: h.label,
      }));

      globeInstanceRef.current.pointsData(points);
      globeInstanceRef.current.arcsData(arcs);
      globeInstanceRef.current.ringsData(ringsData);
      
      // Force refresh polygon colors on highlights change
      globeInstanceRef.current.polygonCapColor(getPolygonColor);
      globeInstanceRef.current.polygonStrokeColor(getPolygonStrokeColor);

      // Auto-focus on Entity A on mount
      if (highlights.length > 0) {
        setTimeout(() => {
          if (globeInstanceRef.current) {
            globeInstanceRef.current.pointOfView(
              { lat: highlights[0].lat, lng: highlights[0].lon, altitude: 2.2 },
              1200
            );
          }
        }, 1000);
      }
    }
  }, [GlobeModule, highlights, arcs, ringsData, getPolygonColor, getPolygonStrokeColor]);

  // Handle Resize
  useEffect(() => {
    if (!GlobeModule || !containerRef.current) return;

    const handleResize = () => {
      if (globeInstanceRef.current && containerRef.current) {
        globeInstanceRef.current.width(containerRef.current.clientWidth);
        globeInstanceRef.current.height(containerRef.current.clientHeight);
      }
    };

    setTimeout(handleResize, 100);

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(containerRef.current);
    window.addEventListener("resize", handleResize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [GlobeModule]);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl select-none">
      {/* Globe Container */}
      <div className="w-full h-[45%] shrink-0 relative border-b border-white/5">
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        
        {/* Hovered Country Indicator */}
        {hoveredCountry && (
          <div className="absolute top-4 left-4 z-20 bg-black/85 backdrop-blur-md border border-cyan-500/30 px-3 py-1.5 rounded-lg">
            <span className="text-cyan-400 font-mono text-xs tracking-wider uppercase">{hoveredCountry}</span>
          </div>
        )}

        {/* Floating Globe Label */}
        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg text-[10px] font-mono text-white/50">
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span>GEOPOLITICAL GLOBE</span>
        </div>
      </div>

      {/* Analysis & Statistics Side Panel */}
      <div className="w-full flex-1 flex flex-col bg-white/[0.01] backdrop-blur-3xl overflow-y-auto custom-scrollbar">
        {/* Panel Header */}
        <div className="p-6 border-b border-white/5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-cyan-400/80 tracking-[0.25em] uppercase flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Scenario Analysis
            </span>
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/25 px-2.5 py-1 rounded-md text-[10px] font-mono font-bold text-red-400">
              <ShieldAlert className="w-3.5 h-3.5" />
              SEVERITY: {data.severity ?? 5}/10
            </div>
          </div>
          
          <h2 className="text-lg font-bold text-white tracking-wide mt-1">
            {data.entity_a} &amp; {data.entity_b} Simulation
          </h2>
          <p className="text-[10px] text-white/40 font-mono uppercase tracking-wider">
            TYPE: {data.scenario_type || "conflict"}
          </p>
        </div>

        {/* Speech Controls & Main Analysis */}
        <div className="p-6 border-b border-white/5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <p className="text-white/80 text-xs leading-relaxed font-sans whitespace-pre-wrap flex-1">
              {data.analysis}
            </p>
            <button
              onClick={toggleSpeech}
              className={`shrink-0 p-2.5 rounded-xl border transition-all duration-300 ${
                isPlayingAudio
                  ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-300 animate-pulse"
                  : "bg-white/5 border-white/10 text-white/70 hover:bg-white/15 hover:border-white/25"
              }`}
              title={isPlayingAudio ? "Pause Audio Analysis" : "Listen to Audio Analysis"}
            >
              {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Key Facts */}
        {data.keyFacts && data.keyFacts.length > 0 && (
          <div className="p-6 border-b border-white/5">
            <h3 className="text-[10px] font-mono text-white/50 tracking-widest uppercase mb-3 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400/80" /> Key Strategic Insights
            </h3>
            <ul className="flex flex-col gap-2.5">
              {data.keyFacts.map((fact, idx) => (
                <li key={idx} className="flex gap-2.5 text-xs text-white/70 leading-relaxed items-start">
                  <span className="text-cyan-400 mt-0.5 font-mono select-none">[{idx + 1}]</span>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Financial Market Impacts */}
        {data.affectedAssets && data.affectedAssets.length > 0 && (
          <div className="p-6">
            <h3 className="text-[10px] font-mono text-white/50 tracking-widest uppercase mb-4 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400/80" /> Market Impact Mapping
            </h3>
            <div className="flex flex-col gap-3">
              {data.affectedAssets.map((asset, idx) => {
                const isUp = asset.direction?.toLowerCase() === "up";
                return (
                  <div
                    key={idx}
                    className="flex items-start justify-between p-3.5 bg-white/[0.02] border border-white/5 rounded-xl transition-all hover:bg-white/[0.04] hover:border-white/10"
                  >
                    <div className="flex flex-col gap-1 pr-4">
                      <span className="font-mono text-xs font-bold text-white tracking-wider">
                        {asset.symbol}
                      </span>
                      <p className="text-[10px] text-white/40 leading-relaxed font-sans">
                        {asset.explanation}
                      </p>
                    </div>
                    <div
                      className={`shrink-0 flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded ${
                        isUp
                          ? "bg-green-500/10 border border-green-500/20 text-green-400"
                          : "bg-red-500/10 border border-red-500/20 text-red-400"
                      }`}
                    >
                      {isUp ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {asset.direction?.toUpperCase()}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
