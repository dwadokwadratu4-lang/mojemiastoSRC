import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Compass,
  Layers,
  Minus,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  AUXILIARY_DECORATIVE_PATHS,
  BUILDING_MODULES,
  GREEN_PARKS,
  INTERSECTION_NODES,
  MAP_HEIGHT,
  MAP_WIDTH,
  ODRA_RIVER_POINTS,
  PASTEL_FILLS,
  RAILWAY_MAIN_POINTS,
  RAILWAY_SIDING_POINTS,
  STREET_EDGES,
  getStreetEdgePoints,
  pointsToRoundedPolygonPath,
  pointsToSmoothPath,
  type BuildingModule,
  type DowntownShortestPath,
  type IntersectionNode,
  type SelectionTarget,
} from '../data/downtownRaciborzData';

export interface DowntownLayerVisibility {
  primaryAxes: boolean;
  secondaryRoads: boolean;
  buildings: boolean;
  natureAndRiver: boolean;
  streetLabels: boolean;
}

interface DowntownMapSvgProps {
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
  layers: DowntownLayerVisibility;
  onToggleLayer: (key: keyof DowntownLayerVisibility) => void;
  shortestPath: DowntownShortestPath | null;
  routeStartId: string;
  routeEndId: string;
  routePickMode: 'start' | 'end' | null;
  onPickNodeForRoute: (nodeId: string) => void;
  resetSignal: number;
  focusTargetSignal?: { x: number; y: number; zoom?: number; tick: number } | null;
}

const INITIAL_VIEWBOX = { x: 0, y: 0, w: MAP_WIDTH, h: MAP_HEIGHT };
const MIN_ZOOM = 0.75;
const MAX_ZOOM = 4.2;

function getCapsuleMetrics(text: string): { width: number; height: number } {
  const w = Math.max(76, text.length * 7.3 + 22);
  return { width: w, height: 24 };
}

export const DowntownMapSvg: React.FC<DowntownMapSvgProps> = ({
  selection,
  onSelect,
  layers,
  onToggleLayer,
  shortestPath,
  routeStartId,
  routeEndId,
  routePickMode,
  onPickNodeForRoute,
  resetSignal,
  focusTargetSignal,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [viewBox, setViewBox] = useState(INITIAL_VIEWBOX);
  const [isPanning, setIsPanning] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [legendOpen, setLegendOpen] = useState(true);

  const panState = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  useEffect(() => {
    if (resetSignal > 0) {
      setViewBox(INITIAL_VIEWBOX);
    }
  }, [resetSignal]);

  useEffect(() => {
    if (!focusTargetSignal) return;
    const zoom = focusTargetSignal.zoom ?? 1.65;
    const w = MAP_WIDTH / zoom;
    const h = MAP_HEIGHT / zoom;
    const x = Math.max(-120, Math.min(MAP_WIDTH - w + 120, focusTargetSignal.x - w / 2));
    const y = Math.max(-100, Math.min(MAP_HEIGHT - h + 100, focusTargetSignal.y - h / 2));
    setViewBox({ x, y, w, h });
  }, [focusTargetSignal]);

  const zoomFactor = INITIAL_VIEWBOX.w / viewBox.w;

  const zoomAtPoint = (scaleDelta: number, clientX?: number, clientY?: number) => {
    setViewBox((prev) => {
      const currentZoom = INITIAL_VIEWBOX.w / prev.w;
      const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, currentZoom * scaleDelta));
      const newW = INITIAL_VIEWBOX.w / nextZoom;
      const newH = INITIAL_VIEWBOX.h / nextZoom;

      let ratioX = 0.5;
      let ratioY = 0.5;
      if (svgRef.current && clientX !== undefined && clientY !== undefined) {
        const rect = svgRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          ratioX = (clientX - rect.left) / rect.width;
          ratioY = (clientY - rect.top) / rect.height;
        }
      }

      const focusX = prev.x + prev.w * ratioX;
      const focusY = prev.y + prev.h * ratioY;
      return {
        x: focusX - newW * ratioX,
        y: focusY - newH * ratioY,
        w: newW,
        h: newH,
      };
    });
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.14 : 0.88;
    zoomAtPoint(factor, e.clientX, e.clientY);
  };

  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    panState.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: viewBox.x,
      origY: viewBox.y,
    };
    setIsPanning(true);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!panState.current.active || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dxPx = e.clientX - panState.current.startX;
    const dyPx = e.clientY - panState.current.startY;
    if (Math.hypot(dxPx, dyPx) > 4) {
      panState.current.moved = true;
    }

    const scaleX = viewBox.w / rect.width;
    const scaleY = viewBox.h / rect.height;
    setViewBox((prev) => ({
      ...prev,
      x: panState.current.origX - dxPx * scaleX,
      y: panState.current.origY - dyPx * scaleY,
    }));
  };

  const handleSvgPointerUp = () => {
    panState.current.active = false;
    setIsPanning(false);
    setTimeout(() => {
      panState.current.moved = false;
    }, 0);
  };

  const safeSelect = (target: SelectionTarget) => {
    if (panState.current.moved) return;
    onSelect(target);
  };

  const handleNodeClick = (node: IntersectionNode) => {
    if (panState.current.moved || node.isBoundary) return;
    if (routePickMode) {
      onPickNodeForRoute(node.id);
      return;
    }
    onSelect({ kind: 'node', nodeId: node.id });
  };

  const highlightedEdgeIds = useMemo(
    () => new Set(shortestPath?.found ? shortestPath.edgeIds : []),
    [shortestPath]
  );
  const highlightedNodeIds = useMemo(
    () => new Set(shortestPath?.found ? shortestPath.nodeIds : []),
    [shortestPath]
  );
  const hasActiveRoute = Boolean(shortestPath?.found);

  // Precomputed vector SVG paths
  const riverPathD = useMemo(() => pointsToSmoothPath(ODRA_RIVER_POINTS, 75), []);
  const railwayMainD = useMemo(() => pointsToSmoothPath(RAILWAY_MAIN_POINTS, 60), []);
  const railwaySidingDs = useMemo(
    () => RAILWAY_SIDING_POINTS.map((pts) => pointsToSmoothPath(pts, 40)),
    []
  );

  const renderedStreets = useMemo(
    () =>
      STREET_EDGES.map((edge) => ({
        edge,
        d: pointsToSmoothPath(getStreetEdgePoints(edge), 48),
      })),
    []
  );

  const visibleNodes = useMemo(
    () => Object.values(INTERSECTION_NODES).filter((n) => !n.isBoundary),
    []
  );

  const hoveredNode =
    hoveredKey?.startsWith('node:') ? INTERSECTION_NODES[hoveredKey.slice(5)] : null;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#DFDBD2] bg-[#F7F5F2]">
      {/* Pasek warstw i kontroli */}
      <div className="z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[#E3DFD7] bg-[#FBF9F6] px-3.5 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Warstwy:
          </span>

          <button
            type="button"
            onClick={() => onToggleLayer('primaryAxes')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              layers.primaryAxes
                ? 'border-[#4A2E8C]/35 bg-[#4A2E8C]/10 text-[#3B2373]'
                : 'border-[#DFDBD2] bg-white text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="flex items-center gap-0.5" aria-hidden="true">
              <span className="h-2 w-2.5 rounded-xs bg-[#4A2E8C]" />
              <span className="h-2 w-2.5 rounded-xs bg-[#9E2A5B]" />
            </span>
            Główne osie
          </button>

          <button
            type="button"
            onClick={() => onToggleLayer('secondaryRoads')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              layers.secondaryRoads
                ? 'border-[#4B79A8]/35 bg-[#4B79A8]/10 text-[#2E547A]'
                : 'border-[#DFDBD2] bg-white text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="h-2 w-3 rounded-xs bg-[#4B79A8]" aria-hidden="true" />
            Sieć lokalna
          </button>

          <button
            type="button"
            onClick={() => onToggleLayer('buildings')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              layers.buildings
                ? 'border-[#D8AE70]/60 bg-[#E9C48C]/25 text-[#5D4118]'
                : 'border-[#DFDBD2] bg-white text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="h-2.5 w-3 rounded-full bg-[#E9C48C] ring-1 ring-[#D8AE70]" aria-hidden="true" />
            Zabudowa
          </button>

          <button
            type="button"
            onClick={() => onToggleLayer('natureAndRiver')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              layers.natureAndRiver
                ? 'border-[#4FA3D1]/45 bg-[#CBE8DF]/55 text-[#1F5447]'
                : 'border-[#DFDBD2] bg-white text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="h-2.5 w-3 rounded-full bg-[#4FA3D1]" aria-hidden="true" />
            Odra i zieleń
          </button>

          <button
            type="button"
            onClick={() => onToggleLayer('streetLabels')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              layers.streetLabels
                ? 'border-slate-400 bg-slate-200/70 text-slate-800'
                : 'border-[#DFDBD2] bg-white text-slate-500 hover:text-slate-800'
            }`}
          >
            Nazwy ulic
          </button>
        </div>

        {/* Kontrolki przybliżania */}
        <div className="flex items-center gap-1">
          <span className="mr-1.5 font-mono text-xs text-slate-500 tabular-nums">
            {Math.round(zoomFactor * 100)}%
          </span>
          <button
            type="button"
            onClick={() => zoomAtPoint(0.82)}
            title="Oddal schemat"
            aria-label="Oddal schemat"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#DFDBD2] bg-white text-slate-700 transition-colors hover:bg-slate-100"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => zoomAtPoint(1.22)}
            title="Przybliż schemat"
            aria-label="Przybliż schemat"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#DFDBD2] bg-white text-slate-700 transition-colors hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setViewBox(INITIAL_VIEWBOX)}
            title="Dopasuj cały schemat"
            aria-label="Dopasuj cały schemat"
            className="inline-flex h-7 items-center gap-1 rounded-md border border-[#DFDBD2] bg-white px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Baner wybierania trasy bezpośrednio na mapie */}
      {routePickMode && (
        <div className="z-10 flex items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-medium text-amber-900">
          <span>
            {routePickMode === 'start'
              ? 'Kliknij węzeł lub skrzyżowanie początkowe bezpośrednio na schemacie…'
              : 'Kliknij węzeł docelowy na schemacie, aby wyznaczyć najkrótszą trasę…'}
          </span>
        </div>
      )}

      {/* Główny obszar SVG */}
      <div className="relative flex-1 bg-[#F7F5F2]">
        <svg
          ref={svgRef}
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
          onWheel={handleWheel}
          onPointerDown={handleSvgPointerDown}
          onPointerMove={handleSvgPointerMove}
          onPointerUp={handleSvgPointerUp}
          onPointerLeave={handleSvgPointerUp}
          className={`h-full w-full select-none touch-none ${
            isPanning ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          role="img"
          aria-label="Schematyczna mapa sieciowa śródmieścia Raciborza"
        >
          <defs>
            <pattern id="downtownGrid" width="120" height="120" patternUnits="userSpaceOnUse">
              <path
                d="M 120 0 L 0 0 0 120"
                fill="none"
                stroke="#EAE6DF"
                strokeWidth="1.2"
              />
            </pattern>
          </defs>

          {/* Tło papieru i subtelna siatka kartograficzna */}
          <rect x="-400" y="-400" width="2600" height="2060" fill="#F7F5F2" />
          <rect x="-400" y="-400" width="2600" height="2060" fill="url(#downtownGrid)" />

          {/* 1. TERENY ZIELONE (#CBE8DF) z dużym zaokrągleniem narożników */}
          {layers.natureAndRiver && (
            <g>
              {GREEN_PARKS.map((park) => {
                const isSelected = selection.kind === 'park' && selection.parkId === park.id;
                const isHovered = hoveredKey === `park:${park.id}`;
                const d = pointsToRoundedPolygonPath(park.points, park.cornerRadius);
                return (
                  <g
                    key={park.id}
                    onClick={() => safeSelect({ kind: 'park', parkId: park.id })}
                    onMouseEnter={() => setHoveredKey(`park:${park.id}`)}
                    onMouseLeave={() => setHoveredKey(null)}
                    className="cursor-pointer"
                  >
                    <path
                      d={d}
                      fill="#CBE8DF"
                      stroke={isSelected ? '#1E7A5D' : isHovered ? '#4AA386' : '#B5DDD0'}
                      strokeWidth={isSelected ? 3 : 1.5}
                    />
                    {park.labelLines && (
                      <text
                        x={park.labelPos[0]}
                        y={park.labelPos[1]}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="600"
                        fill="#2A6552"
                        className="pointer-events-none"
                      >
                        {park.labelLines.map((line, i) => (
                          <tspan
                            key={i}
                            x={park.labelPos[0]}
                            dy={i === 0 ? 0 : 14}
                          >
                            {line}
                          </tspan>
                        ))}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* 2. RZEKA ODRA (#4FA3D1) z wyraźnym rozdzieleniem brzegów */}
          {layers.natureAndRiver && (
            <g
              onClick={() => safeSelect({ kind: 'river' })}
              onMouseEnter={() => setHoveredKey('river')}
              onMouseLeave={() => setHoveredKey(null)}
              className="cursor-pointer"
            >
              {/* Zewnętrzna strefa brzegowa (skarpy i wały) */}
              <path
                d={riverPathD}
                fill="none"
                stroke="#DFEDF4"
                strokeWidth="54"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Wyraźne linie obu brzegów */}
              <path
                d={riverPathD}
                fill="none"
                stroke={
                  selection.kind === 'river' || hoveredKey === 'river' ? '#1E6E9E' : '#3584B0'
                }
                strokeWidth="40"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Jasny pas oddzielający linię brzegu od nurtu */}
              <path
                d={riverPathD}
                fill="none"
                stroke="#F7F5F2"
                strokeWidth="34"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Główny błękitny nurt rzeki Odry (#4FA3D1) */}
              <path
                d={riverPathD}
                fill="none"
                stroke="#4FA3D1"
                strokeWidth="26"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Subtelna oś nurtu */}
              <path
                d={riverPathD}
                fill="none"
                stroke="#76BBE0"
                strokeWidth="2.5"
                strokeDasharray="12 14"
                strokeLinecap="round"
              />

              {/* Etykiety rzeki Odry w czystych miejscach */}
              <text
                x="895"
                y="261"
                textAnchor="middle"
                fontSize="13.5"
                fontWeight="700"
                fill="#FFFFFF"
                letterSpacing="1.6"
                className="pointer-events-none"
              >
                Rzeka Odra
              </text>
              <text
                x="1405"
                y="314"
                transform="rotate(17, 1405, 314)"
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="700"
                fill="#FFFFFF"
                letterSpacing="1.4"
                className="pointer-events-none"
              >
                Odra
              </text>
              <text
                x="1720"
                y="815"
                transform="rotate(84, 1720, 815)"
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="#FFFFFF"
                letterSpacing="1.6"
                className="pointer-events-none"
              >
                Odra
              </text>
            </g>
          )}

          {/* 3. INFRASTRUKTURA KOLEJOWA (Most kolejowy nad Odrą i Dworzec PKP) */}
          <g className="pointer-events-none">
            {railwaySidingDs.map((d, i) => (
              <path
                key={`siding-${i}`}
                d={d}
                fill="none"
                stroke="#A5A29B"
                strokeWidth="2"
                strokeDasharray="4 6"
                strokeLinecap="round"
              />
            ))}
            {/* Nasyp / obudowa torowiska */}
            <path
              d={railwayMainD}
              fill="none"
              stroke="#EAE6DE"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d={railwayMainD}
              fill="none"
              stroke="#64748B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d={railwayMainD}
              fill="none"
              stroke="#F7F5F2"
              strokeWidth="2.5"
              strokeDasharray="7 8"
              strokeLinecap="round"
            />
            <path
              d={railwayMainD}
              fill="none"
              stroke="#475569"
              strokeWidth="9"
              strokeDasharray="2 12"
              strokeOpacity="0.65"
            />

            {/* Most kolejowy nad Odrą — czysta biała kapsułka */}
            <g transform="translate(1595, 422)">
              <rect
                x="-76"
                y="-19"
                width="152"
                height="36"
                rx="12"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="1.5"
              />
              <text
                x="0"
                y="-2"
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#1E293B"
              >
                Most kolejowy
              </text>
              <text
                x="0"
                y="11"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="#475569"
              >
                nad Odrą
              </text>
            </g>
          </g>

          {/* 4. NOWOCZESNA ZABUDOWA MODUŁOWA (kapsułki, koraliki i zaokrąglone wieloboki — bez ostrych kątów) */}
          {layers.buildings && (
            <g>
              {BUILDING_MODULES.map((b: BuildingModule) => {
                const palette = PASTEL_FILLS[b.tone];
                const isSelected =
                  selection.kind === 'building' && selection.buildingId === b.id;
                const isHovered = hoveredKey === `bld:${b.id}`;
                const cx = b.x ?? 0;
                const cy = b.y ?? 0;
                const w = b.w ?? 60;
                const h = b.h ?? 34;
                const rx = b.shape === 'pill' ? h / 2 : b.rx ?? 18;
                const transform = b.angle ? `rotate(${b.angle}, ${cx}, ${cy})` : undefined;

                const labelText = b.shortLabel || b.addressNumber;

                return (
                  <g
                    key={b.id}
                    onClick={() => safeSelect({ kind: 'building', buildingId: b.id })}
                    onMouseEnter={() => setHoveredKey(`bld:${b.id}`)}
                    onMouseLeave={() => setHoveredKey(null)}
                    className={b.isLandmark ? 'cursor-pointer' : 'cursor-pointer'}
                  >
                    <g transform={transform}>
                      {b.shape === 'poly' && b.points ? (
                        <path
                          d={pointsToRoundedPolygonPath(b.points, b.polyRadius ?? 18)}
                          fill={palette.fill}
                          stroke={
                            isSelected ? '#4A2E8C' : isHovered ? '#334155' : palette.stroke
                          }
                          strokeWidth={isSelected ? 3 : isHovered ? 2 : 1.25}
                        />
                      ) : (
                        <rect
                          x={cx - w / 2}
                          y={cy - h / 2}
                          width={w}
                          height={h}
                          rx={rx}
                          ry={rx}
                          fill={palette.fill}
                          stroke={
                            isSelected ? '#4A2E8C' : isHovered ? '#334155' : palette.stroke
                          }
                          strokeWidth={isSelected ? 3 : isHovered ? 2 : 1.25}
                        />
                      )}
                    </g>

                    {/* Krótki napis / numer adresowy w środku modułu (zawsze poziomy dla maksymalnej czytelności) */}
                    {labelText && (
                      <g className="pointer-events-none">
                        {b.shortLabel && b.addressNumber ? (
                          <>
                            <text
                              x={cx}
                              y={cy - 2}
                              textAnchor="middle"
                              fontSize="10.5"
                              fontWeight="700"
                              fill={palette.text}
                            >
                              {b.shortLabel}
                            </text>
                            <text
                              x={cx}
                              y={cy + 10}
                              textAnchor="middle"
                              fontSize="9.5"
                              fontWeight="600"
                              fill={palette.text}
                              opacity="0.82"
                              style={{ fontFamily: 'var(--font-mono)' }}
                            >
                              {b.addressNumber}
                            </text>
                          </>
                        ) : (
                          <text
                            x={cx}
                            y={cy + 3.5}
                            textAnchor="middle"
                            fontSize={b.shortLabel ? '10.5' : '10'}
                            fontWeight={b.shortLabel ? '700' : '600'}
                            fill={palette.text}
                            style={
                              !b.shortLabel ? { fontFamily: 'var(--font-mono)' } : undefined
                            }
                          >
                            {labelText}
                          </text>
                        )}
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {/* 5. SZARE CIEŃSZE LINIE POMOCNICZE I DROGI DRUGORZĘDNE */}
          {layers.secondaryRoads && (
            <g>
              {/* Dekoracyjne uliczki pomocnicze i bulwary */}
              {AUXILIARY_DECORATIVE_PATHS.map((aux, i) => (
                <g key={`aux-dec-${i}`}>
                  <path
                    d={pointsToSmoothPath(aux.points, 28)}
                    fill="none"
                    stroke="#B5B0A8"
                    strokeWidth={aux.dashed ? '2.2' : '3'}
                    strokeDasharray={aux.dashed ? '5 6' : undefined}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={hasActiveRoute ? 0.55 : 0.9}
                  />
                  {layers.streetLabels && aux.label && aux.labelPos && (
                    <text
                      x={aux.labelPos[0]}
                      y={aux.labelPos[1]}
                      transform={
                        aux.labelAngle
                          ? `rotate(${aux.labelAngle}, ${aux.labelPos[0]}, ${aux.labelPos[1]})`
                          : undefined
                      }
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="500"
                      fill="#525866"
                      stroke="#F7F5F2"
                      strokeWidth="3.5"
                      paintOrder="stroke"
                      className="pointer-events-none"
                    >
                      {aux.label}
                    </text>
                  )}
                </g>
              ))}

              {/* Krawędzie grafu: poziom auxiliary (#B5B0A8) */}
              {renderedStreets
                .filter(({ edge }) => edge.tier === 'auxiliary')
                .map(({ edge, d }) => {
                  const isOnRoute = highlightedEdgeIds.has(edge.id);
                  return (
                    <path
                      key={edge.id}
                      d={d}
                      fill="none"
                      stroke="#B5B0A8"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={hasActiveRoute && !isOnRoute ? 0.45 : 0.95}
                    />
                  );
                })}

              {/* Krawędzie grafu: poziom secondary (#4B79A8) z delikatną obwódką tła */}
              {renderedStreets
                .filter(({ edge }) => edge.tier === 'secondary')
                .map(({ edge, d }) => {
                  const isOnRoute = highlightedEdgeIds.has(edge.id);
                  return (
                    <g
                      key={edge.id}
                      opacity={hasActiveRoute && !isOnRoute ? 0.42 : 1}
                    >
                      <path
                        d={d}
                        fill="none"
                        stroke="#F7F5F2"
                        strokeWidth="9.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke="#4B79A8"
                        strokeWidth="5.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </g>
                  );
                })}
            </g>
          )}

          {/* 6. GŁÓWNE OSIE KOMUNIKACYJNE (#4A2E8C głęboki fiolet oraz #9E2A5B bordo) */}
          {layers.primaryAxes && (
            <g>
              {/* Najpierw biała obwódka separująca dla wszystkich osi głównych */}
              {renderedStreets
                .filter(({ edge }) => edge.tier === 'purple' || edge.tier === 'burgundy')
                .map(({ edge, d }) => {
                  const isOnRoute = highlightedEdgeIds.has(edge.id);
                  return (
                    <path
                      key={`casing-${edge.id}`}
                      d={d}
                      fill="none"
                      stroke="#F7F5F2"
                      strokeWidth="14.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={hasActiveRoute && !isOnRoute ? 0.45 : 1}
                    />
                  );
                })}

              {/* Głęboki fiolet #4A2E8C */}
              {renderedStreets
                .filter(({ edge }) => edge.tier === 'purple')
                .map(({ edge, d }) => {
                  const isOnRoute = highlightedEdgeIds.has(edge.id);
                  return (
                    <path
                      key={edge.id}
                      d={d}
                      fill="none"
                      stroke="#4A2E8C"
                      strokeWidth="9.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={hasActiveRoute && !isOnRoute ? 0.36 : 1}
                    />
                  );
                })}

              {/* Bordo #9E2A5B */}
              {renderedStreets
                .filter(({ edge }) => edge.tier === 'burgundy')
                .map(({ edge, d }) => {
                  const isOnRoute = highlightedEdgeIds.has(edge.id);
                  return (
                    <path
                      key={edge.id}
                      d={d}
                      fill="none"
                      stroke="#9E2A5B"
                      strokeWidth="9.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity={hasActiveRoute && !isOnRoute ? 0.36 : 1}
                    />
                  );
                })}

              {/* Charakterystyczne owalne Rondo Zamkowe / Reymonta */}
              <g
                transform="translate(1045, 412) rotate(8)"
                opacity={hasActiveRoute && !highlightedNodeIds.has('n_rondo_zamkowe') ? 0.45 : 1}
              >
                <ellipse
                  cx="0"
                  cy="0"
                  rx="80"
                  ry="32"
                  fill="#CBE8DF"
                  stroke="#F7F5F2"
                  strokeWidth="15"
                />
                <ellipse
                  cx="0"
                  cy="0"
                  rx="80"
                  ry="32"
                  fill="#CBE8DF"
                  stroke="#9E2A5B"
                  strokeWidth="9.5"
                />
              </g>

              {/* Rondo przy Zamku / Bosacka */}
              <g
                transform="translate(1168, 128)"
                opacity={hasActiveRoute && !highlightedNodeIds.has('n_rondo_bosacka') ? 0.45 : 1}
              >
                <circle
                  r="23"
                  fill="#CBE8DF"
                  stroke="#F7F5F2"
                  strokeWidth="14"
                />
                <circle
                  r="23"
                  fill="#CBE8DF"
                  stroke="#4A2E8C"
                  strokeWidth="9"
                />
              </g>
            </g>
          )}

          {/* 7. PODŚWIETLENIE WYZNACZONEJ TRASY NA SIECI ULIC */}
          {shortestPath?.found && (
            <g className="pointer-events-none">
              {renderedStreets
                .filter(({ edge }) => highlightedEdgeIds.has(edge.id))
                .map(({ edge, d }) => (
                  <g key={`route-${edge.id}`}>
                    <path
                      d={d}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="18"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.32"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="7.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke="#FEF3C7"
                      strokeWidth="3.5"
                      strokeDasharray="10 8"
                      strokeLinecap="round"
                      className="route-flow-line"
                    />
                  </g>
                ))}
            </g>
          )}

          {/* 8. ETYKIETY NAZW ULIC (czytelne na każdej warstwie) */}
          {layers.streetLabels && (
            <g className="pointer-events-none">
              {renderedStreets
                .filter(({ edge }) => edge.showLabel && edge.labelPos)
                .map(({ edge }) => {
                  const [lx, ly] = edge.labelPos!;
                  const isPrimary = edge.tier === 'purple' || edge.tier === 'burgundy';
                  return (
                    <text
                      key={`lbl-${edge.id}`}
                      x={lx}
                      y={ly}
                      transform={
                        edge.labelAngle ? `rotate(${edge.labelAngle}, ${lx}, ${ly})` : undefined
                      }
                      textAnchor="middle"
                      fontSize={isPrimary ? '12' : '11'}
                      fontWeight={isPrimary ? '700' : '600'}
                      fill={
                        edge.tier === 'purple'
                          ? '#341E68'
                          : edge.tier === 'burgundy'
                          ? '#7B1D45'
                          : edge.tier === 'secondary'
                          ? '#2C4F75'
                          : '#4B5563'
                      }
                      stroke="#F7F5F2"
                      strokeWidth="4.2"
                      strokeLinejoin="round"
                      paintOrder="stroke"
                    >
                      {edge.name}
                    </text>
                  );
                })}
            </g>
          )}

          {/* 9. WĘZŁY SKRZYŻOWAŃ, ROND I PLACÓW (kropki/okręgi + białe kapsułki po polsku) */}
          <g>
            {visibleNodes.map((node) => {
              const isSelected = selection.kind === 'node' && selection.nodeId === node.id;
              const isHovered = hoveredKey === `node:${node.id}`;
              const isOnRoute = highlightedNodeIds.has(node.id);
              const isRouteStart = hasActiveRoute && routeStartId === node.id;
              const isRouteEnd = hasActiveRoute && routeEndId === node.id;

              const baseRadius =
                node.radius ?? (node.kind === 'roundabout' || node.kind === 'transit' ? 13 : node.showCapsule ? 9 : 6);
              const r = isSelected || isHovered ? baseRadius + 2 : baseRadius;

              let ringColor = '#4A2E8C';
              if (node.kind === 'transit' || node.id === 'n_rondo_zamkowe' || node.id === 'n_rynek') {
                ringColor = '#9E2A5B';
              } else if (!node.showCapsule) {
                ringColor = '#4B79A8';
              }
              if (isRouteStart) ringColor = '#16A34A';
              else if (isRouteEnd) ringColor = '#DC2626';
              else if (isOnRoute) ringColor = '#D97706';
              else if (isSelected) ringColor = '#0284C7';

              const labelStr = node.shortLabel || node.name;
              const capsule = getCapsuleMetrics(labelStr);
              const dx = node.labelDx ?? 0;
              const dy = node.labelDy ?? -24;
              const align = node.labelAlign ?? 'middle';
              const rectX =
                align === 'start'
                  ? 0
                  : align === 'end'
                  ? -capsule.width
                  : -capsule.width / 2;

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => handleNodeClick(node)}
                  onMouseEnter={() => setHoveredKey(`node:${node.id}`)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className="cursor-pointer"
                  opacity={hasActiveRoute && !isOnRoute && !isSelected ? 0.52 : 1}
                >
                  {(isSelected || isRouteStart || isRouteEnd) && (
                    <circle
                      r={r + 5}
                      fill="none"
                      stroke={ringColor}
                      strokeWidth="2.5"
                      strokeOpacity="0.45"
                    />
                  )}

                  {/* Kropka / okrąg węzła */}
                  <circle
                    r={r}
                    fill={
                      isRouteStart
                        ? '#DCFCE7'
                        : isRouteEnd
                        ? '#FEE2E2'
                        : '#FFFFFF'
                    }
                    stroke={ringColor}
                    strokeWidth={node.showCapsule ? 3.8 : 2.5}
                  />

                  {/* Mała kropka wewnętrzna dla węzłów głównych */}
                  {node.kind === 'transit' && (
                    <circle r={4} fill={ringColor} className="pointer-events-none" />
                  )}

                  {/* Czysta biała kapsułka etykiety po polsku */}
                  {node.showCapsule && (
                    <g transform={`translate(${dx}, ${dy})`} className="pointer-events-none">
                      <line
                        x1={-dx * 0.45}
                        y1={-dy * 0.45}
                        x2={0}
                        y2={0}
                        stroke={isSelected ? ringColor : '#94A3B8'}
                        strokeWidth="1.4"
                        opacity="0.7"
                      />
                      <rect
                        x={rectX}
                        y={-capsule.height / 2}
                        width={capsule.width}
                        height={capsule.height}
                        rx={12}
                        fill="#FFFFFF"
                        stroke={isSelected ? ringColor : isHovered ? '#475569' : '#CBD5E1'}
                        strokeWidth={isSelected ? 2 : 1.5}
                      />
                      <text
                        x={rectX + capsule.width / 2}
                        y={4}
                        textAnchor="middle"
                        fontSize="11.5"
                        fontWeight="600"
                        fill="#0F172A"
                      >
                        {labelStr}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {/* Dymek podglądu dla skrzyżowań bez stałej kapsułki */}
          {hoveredNode && !hoveredNode.showCapsule && (
            <g
              transform={`translate(${hoveredNode.x}, ${hoveredNode.y - 22})`}
              className="pointer-events-none"
            >
              <rect
                x={-(hoveredNode.name.length * 3.8 + 14)}
                y="-13"
                width={hoveredNode.name.length * 7.6 + 28}
                height="24"
                rx="12"
                fill="#1E293B"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="600"
                fill="#FFFFFF"
              >
                {hoveredNode.name}
              </text>
            </g>
          )}
        </svg>

        {/* Płytka tytułowa i legenda w lewym dolnym rogu w stylu wzoru */}
        <div className="pointer-events-auto absolute bottom-3 left-3 max-w-[300px] rounded-xl border border-[#DFDBD2] bg-[#FFFFFF]/95 p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold tracking-tight text-slate-900">
                SCHEMAT SIECIOWY CENTRUM RACIBORZA
              </div>
              <div className="text-[10px] text-slate-500">
                Graf skrzyżowań z zabudową modułową
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLegendOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-[#E3DFD7] bg-[#F7F5F2] px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200/70"
            >
              <Compass className="h-3 w-3 text-[#4A2E8C]" aria-hidden="true" />
              {legendOpen ? 'Ukryj' : 'Legenda'}
            </button>
          </div>

          {legendOpen && (
            <div className="mt-2.5 space-y-1.5 border-t border-[#EAE6DF] pt-2 text-[11px] text-slate-700">
              <div className="flex items-center gap-2">
                <span className="h-2 w-5 shrink-0 rounded-full bg-[#4A2E8C]" />
                <span>Główne ciągi i arterie (fiolet)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-5 shrink-0 rounded-full bg-[#9E2A5B]" />
                <span>Pierścień komunikacyjny i tranzyt (bordo)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-5 shrink-0 rounded-full bg-[#4B79A8]" />
                <span>Ulice śródmiejskie i drugorzędne</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1 w-5 shrink-0 rounded-full bg-[#B5B0A8]" />
                <span>Drogi pomocnicze i łączniki</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-5 shrink-0 rounded-full bg-[#4FA3D1]" />
                <span>Oś rzeki Odry (wyraźne brzegi)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-5 shrink-0 rounded-md bg-[#CBE8DF] ring-1 ring-[#B5DDD0]" />
                <span>Parki i skwery miejskie</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex shrink-0 gap-0.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E9C48C]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E4A69E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CFC8E3]" />
                </span>
                <span>Zabudowa modułowa (pastelowa)</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
