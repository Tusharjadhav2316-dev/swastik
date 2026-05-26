"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

export interface GlobePin {
  lat: number;
  lon: number;
  label: string;
  type: string;
}

export interface GlobeViewProps {
  pins: GlobePin[];
  onPinClick?: (pin: GlobePin) => void;
  onCountryClick?: (countryName: string) => void;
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

export default function GlobeView({ pins, onPinClick, onCountryClick }: GlobeViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const globeInstanceRef = useRef<any>(null);
  const [GlobeModule, setGlobeModule] = useState<any>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string>("");

  // Dynamically load Globe to avoid SSR issues
  useEffect(() => {
    import("globe.gl").then((mod) => {
      setGlobeModule(() => mod.default);
    });
  }, []);

  const handleCountryClick = useCallback((countryName: string) => {
    if (onCountryClick) onCountryClick(countryName);
  }, [onCountryClick]);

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
      globe.controls().autoRotateSpeed = 0.4;
      globe.controls().enableZoom = true;

      containerRef.current.addEventListener("mouseenter", () => {
        globe.controls().autoRotate = false;
      });
      containerRef.current.addEventListener("mouseleave", () => {
        globe.controls().autoRotate = true;
        setHoveredCountry("");
      });

      // Point (pin) settings
      globe
        .pointLat("lat")
        .pointLng("lon")
        .pointRadius((d: any) => d.type === "conflict" ? 0.6 : 0.4)
        .pointAltitude((d: any) => d.type === "conflict" ? 0.06 : 0.03)
        .pointColor((d: any) => {
          if (d.type === "conflict") return "#ff4444";
          if (d.type === "news") return "#4488ff";
          if (d.type === "disaster") return "#ffaa00";
          return "#00d4ff";
        })
        .pointLabel((d: any) => `
          <div style="background: rgba(0,0,0,0.85); padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(0,212,255,0.3); font-family: monospace; font-size: 11px; max-width: 200px;">
            <div style="color: ${d.type === 'conflict' ? '#ff4444' : d.type === 'disaster' ? '#ffaa00' : '#4488ff'}; font-weight: bold; margin-bottom: 4px; text-transform: uppercase; font-size: 9px; letter-spacing: 2px;">${d.type}</div>
            <div style="color: #fff;">${d.label}</div>
          </div>
        `)
        .onPointClick((d: any) => {
          if (onPinClick) onPinClick(d);
        });

      // Country polygons via topojson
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
            .polygonCapColor(() => "rgba(0, 0, 0, 0)")
            .polygonSideColor(() => "rgba(0, 212, 255, 0.05)")
            .polygonStrokeColor(() => "rgba(0, 212, 255, 0.15)")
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
                d === hoverD ? "rgba(0, 212, 255, 0.25)" : "rgba(0, 0, 0, 0)"
              );
              if (hoverD) {
                const name = COUNTRY_NAMES[hoverD.id] || "";
                setHoveredCountry(name);
              } else {
                setHoveredCountry("");
              }
            })
            .onPolygonClick((d: any) => {
              const name = COUNTRY_NAMES[d.id] || "";
              if (name) handleCountryClick(name);
            });
        })
        .catch((err) => console.error("Failed to load country polygons:", err));

      globeInstanceRef.current = globe;
    }

    // Update pins
    if (globeInstanceRef.current) {
      globeInstanceRef.current.pointsData(pins);
    }
  }, [GlobeModule, pins, onPinClick, handleCountryClick]);

  // Handle resize
  useEffect(() => {
    if (!GlobeModule || !containerRef.current) return;

    const handleResize = () => {
      if (globeInstanceRef.current && containerRef.current) {
        globeInstanceRef.current.width(containerRef.current.clientWidth);
        globeInstanceRef.current.height(containerRef.current.clientHeight);
      }
    };

    // Initial size
    setTimeout(handleResize, 100);

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    
    resizeObserver.observe(containerRef.current);
    window.addEventListener("resize", handleResize);
    
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [GlobeModule]);

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      
      {/* Hovered Country Indicator */}
      {hoveredCountry && (
        <div className="absolute top-4 right-4 z-20 bg-black/80 backdrop-blur-xl border border-cyan-500/30 px-4 py-2 rounded-lg">
          <span className="text-cyan-400 font-mono text-sm tracking-wider">{hoveredCountry}</span>
        </div>
      )}
    </div>
  );
}
