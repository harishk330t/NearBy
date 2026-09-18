import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Minus, 
  RotateCcw, 
  MapPin, 
  Star, 
  X, 
  ExternalLink, 
  Calendar, 
  Navigation,
  Compass
} from 'lucide-react';
import { BENGALURU_LOCALITIES, CATEGORIES } from '../data/localities';

const FakeMap = ({
  providers = [],
  selectedProvider = null,
  onSelectProvider = null,
  onBookProvider = null,
  isPicker = false,
  pickerCoords = { x: 50, y: 50 },
  onCoordsChange = null,
  height = 'h-[540px]',
  showLocalityFilter = true,
  activeLocality = 'All',
  onLocalityChange = null,
}) => {
  const navigate = useNavigate();
  const [zoom, setZoom] = useState(1);
  const [activePin, setActivePin] = useState(null);
  const mapRef = useRef(null);

  // Determine active provider popup (either internally clicked pin or externally passed selectedProvider)
  const popupProvider = activePin || (selectedProvider && providers.find(p => p._id === selectedProvider._id));

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 2.2));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.9));
  const handleResetZoom = () => {
    setZoom(1);
    setActivePin(null);
  };

  const handleMapClick = (e) => {
    if (!isPicker || !mapRef.current) return;
    const rect = mapRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Clamp between 5% and 95%
    const clampedX = Math.round(Math.max(5, Math.min(95, x)));
    const clampedY = Math.round(Math.max(5, Math.min(95, y)));

    if (onCoordsChange) {
      onCoordsChange({ x: clampedX, y: clampedY });
    }
  };

  const getCategoryColor = (category) => {
    const found = CATEGORIES.find(c => c.name.toLowerCase() === (category || '').toLowerCase());
    return found ? found.color : 'bg-blue-600';
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-lg bg-slate-900 select-none">
      {/* Map Header Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700/60 shadow-md pointer-events-auto">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-xs font-semibold text-white tracking-wide flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-blue-400" />
            Bengaluru Interactive City Grid
          </span>
          <span className="text-[11px] text-slate-400 border-l border-slate-700 pl-2">
            {providers.length} {providers.length === 1 ? 'provider' : 'providers'}
          </span>
        </div>

        {/* Map Control Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1 rounded-xl border border-slate-700/60 shadow-md pointer-events-auto">
          <button
            onClick={handleZoomIn}
            title="Zoom in"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            title="Zoom out"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            title="Reset View"
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Locality Quick Selector Pills */}
      {showLocalityFilter && (
        <div className="absolute bottom-3 left-3 right-3 z-20 overflow-x-auto flex items-center gap-1.5 py-1 px-2 bg-slate-900/80 backdrop-blur-md rounded-xl border border-slate-700/50 shadow-md no-scrollbar">
          <button
            onClick={() => {
              if (onLocalityChange) onLocalityChange('All');
              setActivePin(null);
            }}
            className={`px-3 py-1 text-xs font-medium rounded-lg whitespace-nowrap transition ${
              activeLocality === 'All'
                ? 'bg-blue-500 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            All Areas
          </button>
          {BENGALURU_LOCALITIES.slice(0, 7).map((loc) => (
            <button
              key={loc.name}
              onClick={() => {
                if (onLocalityChange) onLocalityChange(loc.name);
                setActivePin(null);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg whitespace-nowrap transition ${
                activeLocality === loc.name
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {loc.name}
            </button>
          ))}
        </div>
      )}

      {/* Map Canvas Container */}
      <div
        ref={mapRef}
        onClick={handleMapClick}
        className={`relative w-full ${height} overflow-hidden ${isPicker ? 'cursor-crosshair' : 'cursor-grab'}`}
      >
        <div
          className="relative w-full h-full transition-transform duration-300 ease-out"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: '50% 50%',
          }}
        >
          {/* Custom Stylized Bengaluru Vector SVG */}
          <svg
            className="w-full h-full object-cover"
            viewBox="0 0 1000 800"
            preserveAspectRatio="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Background gradient */}
              <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="50%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              {/* Grid pattern */}
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#334155" strokeWidth="0.5" strokeOpacity="0.4" />
              </pattern>

              {/* Lake gradient */}
              <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0284c7" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#0369a1" stopOpacity="0.6" />
              </linearGradient>

              {/* Park gradient */}
              <linearGradient id="parkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#15803d" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#166534" stopOpacity="0.5" />
              </linearGradient>

              {/* Locality zone gradient */}
              <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Base Background */}
            <rect width="1000" height="800" fill="url(#bgGrad)" />
            <rect width="1000" height="800" fill="url(#grid)" />

            {/* Bengaluru City Outline / District Silhouette */}
            <path
              d="M 220 180 Q 420 80 620 120 Q 820 190 890 380 Q 940 580 840 700 Q 650 780 460 760 Q 260 740 180 580 Q 130 400 220 180 Z"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="1.5"
              strokeDasharray="6 4"
              opacity="0.45"
            />

            {/* Major Arterial Roads & Expressways */}
            {/* Outer Ring Road (ORR) Circuit */}
            <ellipse
              cx="580"
              cy="480"
              rx="280"
              ry="220"
              fill="none"
              stroke="#64748b"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              opacity="0.5"
            />
            {/* Hosur Elevated Highway (Koramangala to Electronic City) */}
            <path
              d="M 500 370 Q 560 500 730 700"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.8"
              opacity="0.6"
            />
            {/* Old Airport Road (Indiranagar to Whitefield/Marathahalli) */}
            <path
              d="M 520 370 Q 680 420 860 440"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2.2"
              opacity="0.5"
            />
            {/* Bellary Road / Airport Express (Central to Hebbal North) */}
            <path
              d="M 480 370 Q 470 240 450 120"
              fill="none"
              stroke="#a855f7"
              strokeWidth="2.2"
              opacity="0.5"
            />
            {/* NICE Peripheral Ring Road */}
            <path
              d="M 200 620 Q 380 720 720 740"
              fill="none"
              stroke="#475569"
              strokeWidth="2"
              opacity="0.35"
            />

            {/* Green Belts (Parks) */}
            {/* Cubbon Park */}
            <path
              d="M 465 330 C 475 315 500 320 505 340 C 500 360 480 365 465 350 Z"
              fill="url(#parkGrad)"
              stroke="#22c55e"
              strokeWidth="1"
            />
            {/* Lalbagh Botanical Gardens */}
            <path
              d="M 440 450 C 460 440 475 455 470 480 C 455 495 435 485 440 450 Z"
              fill="url(#parkGrad)"
              stroke="#22c55e"
              strokeWidth="1"
            />

            {/* Water Bodies (Bengaluru Lakes) */}
            {/* Ulsoor Lake */}
            <path
              d="M 550 330 C 565 320 580 330 575 350 C 565 365 545 355 550 330 Z"
              fill="url(#waterGrad)"
              stroke="#38bdf8"
              strokeWidth="1"
            />
            {/* Bellandur Lake */}
            <ellipse cx="690" cy="510" rx="45" ry="25" fill="url(#waterGrad)" stroke="#38bdf8" strokeWidth="1" />
            {/* Agara Lake */}
            <ellipse cx="610" cy="560" rx="25" ry="18" fill="url(#waterGrad)" stroke="#38bdf8" strokeWidth="1" />
            {/* Hebbal Lake */}
            <ellipse cx="450" cy="180" rx="35" ry="20" fill="url(#waterGrad)" stroke="#38bdf8" strokeWidth="1" />

            {/* Locality Territory Zones & Labels */}
            {/* Central / MG Road */}
            <circle cx="490" cy="350" r="45" fill="url(#hubGlow)" />
            <text x="490" y="375" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700" letterSpacing="1">
              MG ROAD / CBD
            </text>

            {/* Indiranagar */}
            <circle cx="640" cy="370" r="50" fill="url(#hubGlow)" />
            <text x="640" y="365" textAnchor="middle" fill="#93c5fd" fontSize="13" fontWeight="700" letterSpacing="0.5">
              INDIRANAGAR
            </text>
            <text x="640" y="380" textAnchor="middle" fill="#64748b" fontSize="10">
              100ft Road / Defense
            </text>

            {/* Koramangala */}
            <circle cx="550" cy="500" r="55" fill="url(#hubGlow)" />
            <text x="550" y="495" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="800" letterSpacing="0.5">
              KORAMANGALA
            </text>
            <text x="550" y="510" textAnchor="middle" fill="#64748b" fontSize="10">
              Tech Startups & Cafes
            </text>

            {/* HSR Layout */}
            <circle cx="630" cy="570" r="45" fill="url(#hubGlow)" />
            <text x="630" y="570" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
              HSR LAYOUT
            </text>

            {/* Whitefield */}
            <circle cx="850" cy="420" r="60" fill="url(#hubGlow)" />
            <text x="850" y="415" textAnchor="middle" fill="#fcd34d" fontSize="14" fontWeight="800" letterSpacing="0.5">
              WHITEFIELD
            </text>
            <text x="850" y="430" textAnchor="middle" fill="#64748b" fontSize="10">
              ITPL / EPIP Zone
            </text>

            {/* Jayanagar */}
            <circle cx="420" cy="530" r="50" fill="url(#hubGlow)" />
            <text x="420" y="530" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
              JAYANAGAR
            </text>

            {/* Malleshwaram */}
            <circle cx="320" cy="270" r="45" fill="url(#hubGlow)" />
            <text x="320" y="270" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontWeight="700">
              MALLESHWARAM
            </text>

            {/* Electronic City */}
            <circle cx="740" cy="690" r="50" fill="url(#hubGlow)" />
            <text x="740" y="685" textAnchor="middle" fill="#a78bfa" fontSize="13" fontWeight="700">
              ELECTRONIC CITY
            </text>
            <text x="740" y="700" textAnchor="middle" fill="#64748b" fontSize="10">
              Phases 1 & 2
            </text>

            {/* Hebbal */}
            <text x="460" y="160" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="600">
              HEBBAL / NORTH
            </text>

            {/* Marathahalli */}
            <text x="780" y="460" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="600">
              MARATHAHALLI
            </text>

            {/* JP Nagar */}
            <text x="430" y="620" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="600">
              JP NAGAR
            </text>
          </svg>

          {/* Coordinate Picker Active Marker (when in profile edit/picker mode) */}
          {isPicker && (
            <div
              className="absolute z-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-150"
              style={{
                left: `${pickerCoords.x}%`,
                top: `${pickerCoords.y}%`,
              }}
            >
              <div className="relative flex items-center justify-center">
                <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-blue-400 opacity-75" />
                <div className="relative w-8 h-8 rounded-full bg-blue-500 border-2 border-white shadow-xl flex items-center justify-center text-white font-bold">
                  <MapPin className="w-5 h-5 fill-current" />
                </div>
                <div className="absolute top-9 px-2 py-0.5 bg-blue-900/90 text-blue-200 border border-blue-500/40 rounded text-[11px] font-mono whitespace-nowrap shadow-lg">
                  ({pickerCoords.x}%, {pickerCoords.y}%)
                </div>
              </div>
            </div>
          )}

          {/* Service Provider Pins */}
          {!isPicker &&
            providers.map((p) => {
              const isSelected = selectedProvider && selectedProvider._id === p._id;
              const isActive = activePin && activePin._id === p._id;
              const categoryColor = getCategoryColor(p.category);

              return (
                <div
                  key={p._id}
                  className="absolute z-10 transition-transform duration-200"
                  style={{
                    left: `${p.fakeX}%`,
                    top: `${p.fakeY}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePin(p);
                      if (onSelectProvider) onSelectProvider(p);
                    }}
                    className={`group relative flex items-center justify-center transition-all duration-200 ${
                      isSelected || isActive ? 'scale-125 z-20' : 'hover:scale-115'
                    }`}
                  >
                    {/* Pulsing ring for high rated / active */}
                    {(p.rating >= 4.8 || isSelected) && (
                      <span className="absolute -inset-1 rounded-full bg-blue-400/50 animate-pin-ring" />
                    )}

                    {/* Pin bubble */}
                    <div
                      className={`relative px-2 py-1 rounded-full text-white font-semibold text-xs flex items-center gap-1 shadow-xl border-2 transition ${categoryColor} ${
                        isSelected || isActive ? 'border-white ring-4 ring-blue-400/40 shadow-blue-900/50' : 'border-slate-900/60'
                      }`}
                    >
                      <MapPin className="w-3 h-3 fill-white" />
                      <span className="text-[11px] font-bold tracking-tight">
                        {p.businessName.split(' ')[0]}
                      </span>
                      <span className="bg-black/30 px-1 py-0.2 rounded text-[10px] flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                        {p.rating || '4.8'}
                      </span>
                    </div>

                    {/* Pin point triangle */}
                    <div className={`w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] -mt-[1px] ${
                      isSelected || isActive ? 'border-t-white' : 'border-t-slate-800'
                    }`} />
                  </button>
                </div>
              );
            })}
        </div>
      </div>

      {/* Interactive Info Window / Popup Card */}
      {popupProvider && !isPicker && (
        <div className="absolute bottom-16 right-4 left-4 sm:left-auto sm:w-80 z-30 bg-white rounded-2xl p-4 shadow-2xl border border-slate-200 transition-all duration-300 animate-in fade-in slide-in-from-bottom-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src={popupProvider.image || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=120&q=80'}
                alt={popupProvider.businessName}
                className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-sm"
              />
              <div>
                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  {popupProvider.category}
                </span>
                <h4 className="text-sm font-bold text-slate-900 line-clamp-1">
                  {popupProvider.businessName}
                </h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                  <span className="flex items-center gap-0.5 font-semibold text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {popupProvider.rating || '4.8'}
                  </span>
                  <span>•</span>
                  <span className="text-slate-600 flex items-center gap-0.5">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {popupProvider.area}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setActivePin(null)}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
            {popupProvider.description}
          </p>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Pricing</span>
              <p className="text-xs font-bold text-slate-800">{popupProvider.priceRange || '₹299 - ₹999'}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(`/provider/${popupProvider._id}`)}
                className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition border border-slate-200"
              >
                Profile
              </button>
              <button
                onClick={() => {
                  if (onBookProvider) {
                    onBookProvider(popupProvider);
                  } else {
                    navigate(`/provider/${popupProvider._id}?action=book`);
                  }
                }}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition shadow-sm flex items-center gap-1"
              >
                <Calendar className="w-3 h-3" />
                Book Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Map Legend Footer */}
      <div className="bg-slate-950/80 px-4 py-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-400" /> Verified Bengaluru Providers
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400" /> Key Expressways & Lakes
          </span>
        </div>
        <span className="hidden sm:inline text-slate-500 font-mono">
          Interactive SVG Map • No External API Needed
        </span>
      </div>
    </div>
  );
};

export default FakeMap;
