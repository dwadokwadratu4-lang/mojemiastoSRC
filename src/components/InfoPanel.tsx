import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Crosshair,
  ExternalLink,
  MapPin,
  Navigation,
  RefreshCw,
  RotateCcw,
  Route,
  Search,
  Sun,
  TreePine,
  Waves,
  Wind,
} from 'lucide-react';
import {
  BUILDING_MODULES,
  GREEN_PARKS,
  INTERSECTION_NODES,
  LANDMARK_BUILDINGS,
  PASTEL_FILLS,
  ROUTABLE_NODES,
  STREET_EDGES,
  type DowntownShortestPath,
  type SelectionTarget,
} from '../data/downtownRaciborzData';
import type {
  HydroStationData,
  WeatherData,
  WikipediaSummary,
} from '../services/liveApis';

interface InfoPanelProps {
  activeTab: 'details' | 'route';
  onTabChange: (tab: 'details' | 'route') => void;
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget, focusCoords?: { x: number; y: number; zoom?: number }) => void;
  hydroStations: HydroStationData[];
  hydroLoading: boolean;
  hydroError: string | null;
  onRetryHydro: () => void;
  weather: WeatherData | null;
  weatherLoading: boolean;
  weatherError: string | null;
  onRetryWeather: () => void;
  wiki: WikipediaSummary | null;
  wikiLoading: boolean;
  wikiError: string | null;
  onRetryWiki: () => void;
  routeStartId: string;
  routeEndId: string;
  onChangeRouteStart: (id: string) => void;
  onChangeRouteEnd: (id: string) => void;
  onSwapRoute: () => void;
  onClearRoute: () => void;
  routePickMode: 'start' | 'end' | null;
  onStartMapPick: () => void;
  shortestPath: DowntownShortestPath | null;
}

function WeatherIcon({ kind }: { kind: WeatherData['conditionKind'] }) {
  const cls = 'h-6 w-6 text-[#4FA3D1]';
  switch (kind) {
    case 'clear':
      return <Sun className={cls} aria-hidden="true" />;
    case 'partly-cloudy':
      return <CloudSun className={cls} aria-hidden="true" />;
    case 'cloudy':
      return <Cloud className={cls} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={cls} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={cls} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={cls} aria-hidden="true" />;
    case 'storm':
      return <CloudLightning className={cls} aria-hidden="true" />;
  }
}

function HydroStatusBadge({
  status,
  label,
}: {
  status: HydroStationData['status'];
  label: string;
}) {
  if (status === 'alarm') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700">
        <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

function normalizeStationKey(name: string): string {
  return name.toLowerCase().replace(/[-\s]+/g, ' ').trim();
}

export const InfoPanel: React.FC<InfoPanelProps> = ({
  activeTab,
  onTabChange,
  selection,
  onSelect,
  hydroStations,
  hydroLoading,
  hydroError,
  onRetryHydro,
  weather,
  weatherLoading,
  weatherError,
  onRetryWeather,
  wiki,
  wikiLoading,
  wikiError,
  onRetryWiki,
  routeStartId,
  routeEndId,
  onChangeRouteStart,
  onChangeRouteEnd,
  onSwapRoute,
  onClearRoute,
  routePickMode,
  onStartMapPick,
  shortestPath,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  React.useEffect(() => {
    setImgFailed(false);
  }, [wiki?.thumbnailUrl, selection]);

  const selectedNode =
    selection.kind === 'node' ? INTERSECTION_NODES[selection.nodeId] : null;
  const selectedBuilding =
    selection.kind === 'building'
      ? BUILDING_MODULES.find((b) => b.id === selection.buildingId) || null
      : null;
  const selectedPark =
    selection.kind === 'park'
      ? GREEN_PARKS.find((p) => p.id === selection.parkId) || null
      : null;

  const connectedStreets = useMemo(() => {
    if (!selectedNode) return [];
    const names = new Set<string>();
    for (const edge of STREET_EDGES) {
      if (edge.from === selectedNode.id || edge.to === selectedNode.id) {
        names.add(edge.name);
      }
    }
    return Array.from(names);
  }, [selectedNode]);

  const filteredDirectory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const items = [
      ...ROUTABLE_NODES.filter((n) => n.showCapsule).map((n) => ({
        key: `node-${n.id}`,
        title: n.name,
        meta: n.addressHint || n.subtitle,
        x: n.x,
        y: n.y,
        target: { kind: 'node', nodeId: n.id } as SelectionTarget,
      })),
      ...LANDMARK_BUILDINGS.map((b) => ({
        key: `bld-${b.id}`,
        title: b.name,
        meta: [b.street, b.addressNumber].filter(Boolean).join(' '),
        x: b.x ?? 900,
        y: b.y ?? 630,
        target: { kind: 'building', buildingId: b.id } as SelectionTarget,
      })),
    ];

    if (!q) return items.slice(0, 8);
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.meta.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [searchQuery]);

  const raciborzHydroStation = useMemo(
    () =>
      hydroStations.find((h) =>
        normalizeStationKey(h.stacja).includes('racibórz')
      ) || hydroStations[0] || null,
    [hydroStations]
  );

  const headerTitle =
    selection.kind === 'node'
      ? selectedNode?.name || 'Węzeł drogowy'
      : selection.kind === 'building'
      ? selectedBuilding?.name || 'Obiekt zabudowy'
      : selection.kind === 'park'
      ? selectedPark?.name || 'Teren zielony'
      : 'Rzeka Odra — odcinek śródmiejski';

  const headerMeta =
    selection.kind === 'node' && selectedNode
      ? selectedNode.addressHint || selectedNode.subtitle
      : selection.kind === 'building' && selectedBuilding
      ? [
          selectedBuilding.category,
          selectedBuilding.street,
          selectedBuilding.addressNumber ? `nr ${selectedBuilding.addressNumber}` : null,
        ]
          .filter(Boolean)
          .join(' · ')
      : selection.kind === 'park' && selectedPark
      ? selectedPark.subtitle
      : 'Oś hydrologiczna śródmieścia · Most Zamkowy i Most kolejowy';

  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-xl border border-[#DFDBD2] bg-white">
      {/* Przełącznik trybu panelu */}
      <div className="border-b border-[#E3DFD7] bg-[#FBF9F6] p-2.5">
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#EAE6DE] p-1">
          <button
            type="button"
            onClick={() => onTabChange('details')}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'details'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Obiekt i dane
          </button>
          <button
            type="button"
            onClick={() => onTabChange('route')}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'route'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            Planer trasy
          </button>
        </div>

        {/* Szybkie wyszukiwanie obiektów i skrzyżowań */}
        {activeTab === 'details' && (
          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj ulicy, placu lub obiektu…"
              className="w-full rounded-lg border border-[#DFDBD2] bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#4A2E8C] focus:outline-none"
            />
          </div>
        )}
      </div>

      {activeTab === 'details' ? (
        <div className="flex-1 divide-y divide-[#EAE6DF] overflow-y-auto">
          {/* Wyniki wyszukiwania jeśli wpisano frazę */}
          {searchQuery.trim().length > 0 && (
            <div className="bg-[#FBF9F6] p-3.5">
              <div className="mb-2 text-[11px] font-semibold text-slate-500">
                Dopasowane obiekty ({filteredDirectory.length})
              </div>
              {filteredDirectory.length === 0 ? (
                <p className="text-xs text-slate-500">Brak pasujących obiektów na schemacie.</p>
              ) : (
                <div className="space-y-1">
                  {filteredDirectory.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        onSelect(item.target, { x: item.x, y: item.y, zoom: 1.75 });
                        setSearchQuery('');
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-md border border-[#E3DFD7] bg-white px-2.5 py-1.5 text-left text-xs transition-colors hover:border-[#4A2E8C]/40 hover:bg-[#F7F5F2]"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-slate-900">{item.title}</div>
                        <div className="truncate text-[11px] text-slate-500">{item.meta}</div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Nagłówek wybranego obiektu */}
          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-slate-900">
                  {headerTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{headerMeta}</p>
              </div>
              {selection.kind === 'river' ? (
                <Waves className="h-5 w-5 shrink-0 text-[#4FA3D1]" aria-hidden="true" />
              ) : selection.kind === 'park' ? (
                <TreePine className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
              ) : selection.kind === 'building' && selectedBuilding ? (
                <span
                  className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    backgroundColor: PASTEL_FILLS[selectedBuilding.tone].fill,
                    borderColor: PASTEL_FILLS[selectedBuilding.tone].stroke,
                  }}
                  aria-hidden="true"
                >
                  <Building2 className="h-3 w-3 text-slate-700" />
                </span>
              ) : null}
            </div>

            {selectedNode && (
              <div className="mt-3 space-y-2.5">
                <p className="text-xs leading-relaxed text-slate-600">
                  {selectedNode.subtitle}
                </p>
                {connectedStreets.length > 0 && (
                  <div className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Zbieg ulic: </span>
                    {connectedStreets.join(' · ')}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeRouteStart(selectedNode.id);
                      onTabChange('route');
                    }}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DFDBD2] bg-[#F7F5F2] px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-[#EAE6DE]"
                  >
                    <Navigation className="h-3.5 w-3.5 text-[#4A2E8C]" aria-hidden="true" />
                    Wyznacz trasę stąd
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect({ kind: 'river' })}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#4FA3D1]/35 bg-[#4FA3D1]/10 px-3 py-1.5 text-xs font-medium text-[#1E6087] transition-colors hover:bg-[#4FA3D1]/20"
                  >
                    <Waves className="h-3.5 w-3.5" aria-hidden="true" />
                    Stan Odry
                  </button>
                </div>
              </div>
            )}

            {selectedBuilding && (
              <div className="mt-3 space-y-2">
                {selectedBuilding.description && (
                  <p className="text-xs leading-relaxed text-slate-600">
                    {selectedBuilding.description}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Hydrologia Odry (IMGW-PIB) */}
          <div className="bg-[#F2F8FB] p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold tracking-wide text-[#1E6087]">
                Rzeka Odra · IMGW-PIB
              </h3>
              <button
                type="button"
                onClick={onRetryHydro}
                title="Odśwież pomiary IMGW"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2A749E] hover:text-[#164A68]"
              >
                <RefreshCw className={`h-3 w-3 ${hydroLoading ? 'animate-spin' : ''}`} />
                Odśwież
              </button>
            </div>

            {hydroLoading && hydroStations.length === 0 ? (
              <div className="mt-3 h-16 animate-pulse rounded-lg bg-[#DCEEF7]" />
            ) : hydroError ? (
              <div className="mt-3 rounded-lg border border-rose-200 bg-white p-3 text-xs text-rose-800">
                <p className="font-semibold">Błąd połączenia z IMGW-PIB</p>
                <button
                  type="button"
                  onClick={onRetryHydro}
                  className="mt-2 inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-800 hover:bg-rose-100"
                >
                  Spróbuj ponownie
                </button>
              </div>
            ) : selection.kind === 'river' ? (
              <div className="mt-3 space-y-2.5">
                {hydroStations.map((st) => (
                  <div
                    key={st.idStacji}
                    className="rounded-lg border border-[#C6E2F0] bg-white p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">{st.stacja}</span>
                      <HydroStatusBadge status={st.status} label={st.statusLabel} />
                    </div>
                    <div className="mt-1.5 flex items-baseline justify-between gap-3">
                      <div className="font-mono text-xl font-bold text-[#1E6087] tabular-nums">
                        {st.stanWodyCm !== null ? `${st.stanWodyCm}` : '—'}
                        <span className="ml-1 text-xs font-medium text-slate-500">cm</span>
                      </div>
                      {st.przeplywM3s !== null && (
                        <div className="font-mono text-xs text-slate-600 tabular-nums">
                          {st.przeplywM3s} m³/s
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : raciborzHydroStation ? (
              <div className="mt-3 rounded-lg border border-[#C6E2F0] bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900">
                    {raciborzHydroStation.stacja}
                  </span>
                  <HydroStatusBadge
                    status={raciborzHydroStation.status}
                    label={raciborzHydroStation.statusLabel}
                  />
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-3">
                  <div className="font-mono text-xl font-bold text-[#1E6087] tabular-nums">
                    {raciborzHydroStation.stanWodyCm !== null
                      ? `${raciborzHydroStation.stanWodyCm}`
                      : '—'}
                    <span className="ml-1 text-xs font-medium text-slate-500">cm</span>
                  </div>
                  {raciborzHydroStation.przeplywM3s !== null && (
                    <div className="font-mono text-xs text-slate-600 tabular-nums">
                      Przepływ: <strong className="text-slate-900">{raciborzHydroStation.przeplywM3s}</strong> m³/s
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Pogoda dla centrum Raciborza (Open-Meteo) */}
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold tracking-wide text-slate-600">
                Pogoda w centrum · Open-Meteo
              </h3>
              {weather?.measuredAt && (
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {weather.measuredAt.replace('T', ' ')}
                </span>
              )}
            </div>

            {weatherLoading ? (
              <div className="mt-3 h-20 animate-pulse rounded-lg bg-slate-100" />
            ) : weatherError ? (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                <p>Nie udało się pobrać pogody ({weatherError}).</p>
                <button
                  type="button"
                  onClick={onRetryWeather}
                  className="mt-2 inline-flex items-center gap-1 rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-50"
                >
                  Ponów próbę
                </button>
              </div>
            ) : weather ? (
              <div className="mt-3 rounded-lg border border-[#E3DFD7] bg-[#FBF9F6] p-3.5">
                <div className="flex items-center gap-3">
                  <WeatherIcon kind={weather.conditionKind} />
                  <div>
                    <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                      {weather.temperatureC.toFixed(1)}
                      <span className="ml-0.5 text-sm font-medium text-slate-500">°C</span>
                    </div>
                    <div className="text-xs font-medium text-slate-600">
                      {weather.conditionLabel}
                    </div>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#E3DFD7] pt-2.5 text-xs">
                  <div>
                    <span className="block text-[11px] text-slate-500">Wiatr</span>
                    <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-800 tabular-nums">
                      <Wind className="h-3 w-3 text-slate-400" aria-hidden="true" />
                      {weather.windSpeedKmh} km/h
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">Wilgotność</span>
                    <span className="font-mono font-semibold text-slate-800 tabular-nums">
                      {weather.humidityPct}%
                    </span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">Ciśnienie</span>
                    <span className="font-mono font-semibold text-slate-800 tabular-nums">
                      {Math.round(weather.pressureHpa)} hPa
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Encyklopedia Wikipedia */}
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold tracking-wide text-slate-600">
                Encyklopedia · Wikipedia
              </h3>
              {wiki?.pageUrl && (
                <a
                  href={wiki.pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#4A2E8C] hover:underline"
                >
                  Pełny artykuł
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>

            {wikiLoading ? (
              <div className="mt-3 space-y-2.5">
                <div className="h-32 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
              </div>
            ) : wikiError ? (
              <div className="mt-3 rounded-lg border border-[#E3DFD7] bg-[#FBF9F6] p-3 text-xs text-slate-600">
                <p>Nie udało się załadować opisu ({wikiError}).</p>
                <button
                  type="button"
                  onClick={onRetryWiki}
                  className="mt-2 inline-flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
                >
                  Spróbuj ponownie
                </button>
              </div>
            ) : wiki ? (
              <div className="mt-3 space-y-3">
                {wiki.thumbnailUrl && !imgFailed ? (
                  <div className="overflow-hidden rounded-lg border border-[#E3DFD7] bg-[#F7F5F2]">
                    <img
                      src={wiki.thumbnailUrl}
                      alt={wiki.title}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-40 w-full object-cover"
                    />
                  </div>
                ) : null}
                <p className="text-xs leading-relaxed text-slate-700">{wiki.extract}</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        /* Zakładka: Planer trasy po sieci ulic śródmieścia */
        <div className="flex flex-1 flex-col divide-y divide-[#EAE6DF] overflow-y-auto">
          <div className="p-5">
            <h2 className="text-base font-bold text-slate-900">
              Planer trasy w śródmieściu
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Wskaż dwa węzły z listy lub kliknij je bezpośrednio na schemacie, aby wyznaczyć najkrótszą ścieżkę po siatce ulic.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onStartMapPick}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  routePickMode
                    ? 'border-amber-400 bg-amber-50 text-amber-900'
                    : 'border-[#DFDBD2] bg-white text-slate-700 hover:bg-[#F7F5F2]'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                {routePickMode
                  ? routePickMode === 'start'
                    ? 'Wybierz punkt 1 na mapie…'
                    : 'Wybierz punkt 2 na mapie…'
                  : 'Wskaż 2 węzły na mapie'}
              </button>
              <button
                type="button"
                onClick={onClearRoute}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#DFDBD2] bg-[#F7F5F2] px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#EAE6DE]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Wyczyść trasę
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="route-start"
                  className="block text-xs font-medium text-slate-700"
                >
                  Punkt początkowy
                </label>
                <select
                  id="route-start"
                  value={routeStartId}
                  onChange={(e) => onChangeRouteStart(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFDBD2] bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4A2E8C] focus:outline-none"
                >
                  <option value="">Wybierz skrzyżowanie lub plac…</option>
                  {ROUTABLE_NODES.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onSwapRoute}
                  disabled={!routeStartId && !routeEndId}
                  className="inline-flex items-center gap-1 rounded-md border border-[#DFDBD2] bg-[#F7F5F2] px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-[#EAE6DE] disabled:opacity-40"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Zamień kierunek
                </button>
              </div>

              <div>
                <label
                  htmlFor="route-end"
                  className="block text-xs font-medium text-slate-700"
                >
                  Punkt docelowy
                </label>
                <select
                  id="route-end"
                  value={routeEndId}
                  onChange={(e) => onChangeRouteEnd(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#DFDBD2] bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#4A2E8C] focus:outline-none"
                >
                  <option value="">Wybierz skrzyżowanie lub plac…</option>
                  {ROUTABLE_NODES.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex-1 p-5">
            {!routeStartId || !routeEndId ? (
              <div className="rounded-lg border border-dashed border-[#DFDBD2] bg-[#FBF9F6] p-4 text-center text-xs text-slate-500">
                Wybierz dwa węzły, aby obliczyć trasę przez siatkę ulic centrum Raciborza.
              </div>
            ) : routeStartId === routeEndId ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                Wybrano ten sam węzeł początkowy i docelowy.
              </div>
            ) : shortestPath?.found ? (
              <div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-amber-900">
                      Najkrótsza trasa piesza / miejska
                    </span>
                    <span className="font-mono text-lg font-bold text-amber-900 tabular-nums">
                      ~{shortestPath.totalMeters} m
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 font-mono text-xs text-amber-800 tabular-nums">
                    <span>~{shortestPath.walkMinutes} min pieszo</span>
                    <span aria-hidden="true">·</span>
                    <span>{shortestPath.steps.length} odcinków</span>
                  </div>
                </div>

                <h4 className="mt-4 text-xs font-semibold tracking-wide text-slate-500">
                  Przebieg trasy po ulicach
                </h4>
                <ol className="mt-2.5 space-y-2">
                  {shortestPath.steps.map((step, idx) => (
                    <li
                      key={`${step.edgeId}-${idx}`}
                      className="flex items-start gap-2.5 rounded-lg border border-[#EAE6DF] bg-[#FBF9F6] px-3 py-2 text-xs"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4A2E8C] font-mono text-[11px] font-bold text-white tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-slate-900">{step.streetName}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {step.fromName} → {step.toName}
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-slate-600 tabular-nums">
                        {step.meters} m
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                Nie znaleziono połączenia między wybranymi węzłami.
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
