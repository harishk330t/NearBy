import React, { useState, useRef } from 'react';
import { Plus, Minus, RotateCcw, MapPin, Compass } from 'lucide-react';
import { BENGALURU_LOCALITIES } from '../data/localities';

const FakeMap = ({
  pickerCoords = { x: 55, y: 62 },
  onCoordsChange = null,
  height = 'h-[460px]',
}) => {
  const [zoom, setZoom] = useState(1);
  const mapRef = useRef(null);

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 2.2));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.9));
  const handleResetZoom = () => setZoom(1);

  const handleMapClick = (e) => {
    if (!mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const clampedX = Math.round(Math.max(5, Math.min(95, x)));
    const clampedY = Math.round(Math.max(5, Math.min(95, y)));

    if (onCoordsChange) {
      onCoordsChange({ x: clampedX, y: clampedY });
    }
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-700/80 shadow-lg bg-slate-900 select-none">
      {/* Map Header */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-700/60 shadow-md pointer-events-auto">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-semibold text-white tracking-wide flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-emerald-400" />
            Bengaluru Spatial Grid
          </span>
          <span className="text-[11px] text-emerald-300 font-mono pl-2 border-l border-slate-700">
            {pickerCoords.x}%, {pickerCoords.y}%
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700/60 shadow-md pointer-events-auto">
          <button
            onClick={handleZoomIn}
            type="button"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            type="button"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            type="button"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div
        ref={mapRef}
        onClick={handleMapClick}
        className={`relative w-full ${height} overflow-hidden cursor-crosshair`}
      >
        <div
          className="relative w-full h-full transition-transform duration-300 ease-out"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: '50% 50%',
          }}
        >
          {/* Stylized SVG Map of Bengaluru */}
          <svg
            className="w-full h-full object-cover"
            viewBox="0 0 1000 800"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="pBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <pattern id="pGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeWidth="0.5" strokeOpacity="0.4" />
              </pattern>
              <linearGradient id="pWater" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0284c7" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0369a1" stopOpacity="0.6" />
              </linearGradient>
              <radialGradient id="pGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1000" height="800" fill="url(#pBgGrad)" />
            <rect width="1000" height="800" fill="url(#pGrid)" />

            {/* City Silhouette */}
            <path
              d="M 220 180 Q 420 80 620 120 Q 820 190 890 380 Q 940 580 840 700 Q 650 780 460 760 Q 260 740 180 580 Q 130 400 220 180 Z"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="1.5"
              strokeDasharray="6 4"
              opacity="0.45"
            />

            {/* Arterial Transit Lines */}
            <ellipse cx="580" cy="480" rx="280" ry="220" fill="none" stroke="#64748b" strokeWidth="2.5" strokeDasharray="8 6" opacity="0.5" />
            <path d="M 500 370 Q 560 500 730 700" fill="none" stroke="#38bdf8" strokeWidth="2.8" opacity="0.6" />
            <path d="M 520 370 Q 680 420 860 440" fill="none" stroke="#f59e0b" strokeWidth="2.2" opacity="0.5" />
            <path d="M 480 370 Q 470 240 450 120" fill="none" stroke="#a855f7" strokeWidth="2.2" opacity="0.5" />

            {/* Lakes */}
            <ellipse cx="690" cy="510" rx="45" ry="25" fill="url(#pWater)" stroke="#38bdf8" strokeWidth="1" />
            <ellipse cx="610" cy="560" rx="25" ry="18" fill="url(#pWater)" stroke="#38bdf8" strokeWidth="1" />
            <ellipse cx="450" cy="180" rx="35" ry="20" fill="url(#pWater)" stroke="#38bdf8" strokeWidth="1" />

            {/* Locality Labels */}
            <circle cx="490" cy="350" r="45" fill="url(#pGlow)" />
            <text x="490" y="375" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">MG ROAD / CBD</text>

            <circle cx="640" cy="370" r="50" fill="url(#pGlow)" />
            <text x="640" y="370" textAnchor="middle" fill="#93c5fd" fontSize="13" fontWeight="700">INDIRANAGAR</text>

            <circle cx="550" cy="500" r="55" fill="url(#pGlow)" />
            <text x="550" y="500" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="800">KORAMANGALA</text>

            <circle cx="630" cy="570" r="45" fill="url(#pGlow)" />
            <text x="630" y="570" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">HSR LAYOUT</text>

            <circle cx="850" cy="420" r="60" fill="url(#pGlow)" />
            <text x="850" y="420" textAnchor="middle" fill="#fcd34d" fontSize="14" fontWeight="800">WHITEFIELD</text>

            <circle cx="420" cy="530" r="50" fill="url(#pGlow)" />
            <text x="420" y="530" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">JAYANAGAR</text>

            <circle cx="320" cy="270" r="45" fill="url(#pGlow)" />
            <text x="320" y="270" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">MALLESHWARAM</text>

            <circle cx="740" cy="690" r="50" fill="url(#pGlow)" />
            <text x="740" y="690" textAnchor="middle" fill="#a78bfa" fontSize="13" fontWeight="700">ELECTRONIC CITY</text>
          </svg>

          {/* Active Provider Pin with Glow and Pulse */}
          <div
            className="absolute z-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-100"
            style={{
              left: `${pickerCoords.x}%`,
              top: `${pickerCoords.y}%`,
            }}
          >
            <div className="relative flex flex-col items-center">
              <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-emerald-400 opacity-75" />
              <div className="relative w-9 h-9 rounded-full bg-emerald-500 border-2 border-white shadow-2xl flex items-center justify-center text-white font-bold">
                <MapPin className="w-5 h-5 fill-current" />
              </div>
              <div className="mt-1 px-2.5 py-0.5 bg-emerald-950/90 text-emerald-200 border border-emerald-500/50 rounded-md text-[11px] font-mono whitespace-nowrap shadow-lg">
                Your Service Pin ({pickerCoords.x}%, {pickerCoords.y}%)
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-950 px-4 py-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Click anywhere on the map to move your service pin</span>
        <span className="text-emerald-400 font-semibold">Active Coordinates: ({pickerCoords.x}%, {pickerCoords.y}%)</span>
      </div>
    </div>
  );
};

export default FakeMap;
