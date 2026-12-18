import { useCallback, useEffect, useMemo, useState } from 'react';
import { Route } from 'lucide-react';
import {
  BUILDING_MODULES,
  GREEN_PARKS,
  INTERSECTION_NODES,
  findDowntownRoute,
  type SelectionTarget,
} from './data/downtownRaciborzData';
import {
  fetchOdraHydroData,
  fetchOpenMeteoWeather,
  fetchWikipediaSummary,
  type HydroStationData,
  type WeatherData,
  type WikipediaSummary,
} from './services/liveApis';
import {
  DowntownMapSvg,
  type DowntownLayerVisibility,
} from './components/DowntownMapSvg';
import { InfoPanel } from './components/InfoPanel';

const RACIBORZ_CENTER_LAT = 50.092;
const RACIBORZ_CENTER_LON = 18.219;

export default function App() {
  const [selection, setSelection] = useState<SelectionTarget>({
    kind: 'node',
    nodeId: 'n_rynek',
  });
  const [activeTab, setActiveTab] = useState<'details' | 'route'>('details');

  const [layers, setLayers] = useState<DowntownLayerVisibility>({
    primaryAxes: true,
    secondaryRoads: true,
    buildings: true,
    natureAndRiver: true,
    streetLabels: true,
  });

  // IMGW-PIB stan wody na Odrze
  const [hydroStations, setHydroStations] = useState<HydroStationData[]>([]);
  const [hydroLoading, setHydroLoading] = useState<boolean>(true);
  const [hydroError, setHydroError] = useState<string | null>(null);
  const [hydroRetryTick, setHydroRetryTick] = useState(0);

  // Open-Meteo pogoda dla centrum Raciborza
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [weatherRetryTick, setWeatherRetryTick] = useState(0);

  // Wikipedia opis i miniatura
  const [wiki, setWiki] = useState<WikipediaSummary | null>(null);
  const [wikiLoading, setWikiLoading] = useState<boolean>(false);
  const [wikiError, setWikiError] = useState<string | null>(null);
  const [wikiRetryTick, setWikiRetryTick] = useState(0);

  // Planer trasy po ulicach śródmieścia
  const [routeStartId, setRouteStartId] = useState<string>('');
  const [routeEndId, setRouteEndId] = useState<string>('');
  const [routePickMode, setRoutePickMode] = useState<'start' | 'end' | null>(null);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [focusTargetSignal, setFocusTargetSignal] = useState<{
    x: number;
    y: number;
    zoom?: number;
    tick: number;
  } | null>(null);

  // 1. Pobieranie danych hydrologicznych IMGW-PIB
  useEffect(() => {
    const controller = new AbortController();
    setHydroLoading(true);
    setHydroError(null);

    fetchOdraHydroData(controller.signal)
      .then((stations) => {
        setHydroStations(stations);
        setHydroLoading(false);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Nieznany błąd połączenia';
        setHydroError(msg);
        setHydroLoading(false);
      });

    return () => controller.abort();
  }, [hydroRetryTick]);

  // 2. Pobieranie aktualnej pogody z Open-Meteo dla centrum Raciborza
  useEffect(() => {
    const controller = new AbortController();
    setWeatherLoading(true);
    setWeatherError(null);

    fetchOpenMeteoWeather(RACIBORZ_CENTER_LAT, RACIBORZ_CENTER_LON, controller.signal)
      .then((data) => {
        setWeather(data);
        setWeatherLoading(false);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Błąd pobierania pogody';
        setWeatherError(msg);
        setWeatherLoading(false);
      });

    return () => controller.abort();
  }, [weatherRetryTick]);

  // 3. Pobieranie hasła z pl.wikipedia.org dla wybranego obiektu (domyślnie Racibórz)
  useEffect(() => {
    let wikiTitle = 'Racibórz';
    if (selection.kind === 'river') {
      wikiTitle = 'Odra';
    } else if (selection.kind === 'node') {
      wikiTitle = INTERSECTION_NODES[selection.nodeId]?.wikiTitle || 'Racibórz';
    } else if (selection.kind === 'building') {
      wikiTitle =
        BUILDING_MODULES.find((b) => b.id === selection.buildingId)?.wikiTitle ||
        'Racibórz';
    } else if (selection.kind === 'park') {
      wikiTitle =
        GREEN_PARKS.find((p) => p.id === selection.parkId)?.wikiTitle || 'Racibórz';
    }

    const controller = new AbortController();
    setWikiLoading(true);
    setWikiError(null);

    fetchWikipediaSummary(wikiTitle, controller.signal)
      .then((summary) => {
        setWiki(summary);
        setWikiLoading(false);
      })
      .catch((err: unknown) => {
        if ((err as { name?: string })?.name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Błąd Wikipedia API';
        setWikiError(msg);
        setWikiLoading(false);
      });

    return () => controller.abort();
  }, [selection, wikiRetryTick]);

  const handleToggleLayer = useCallback((key: keyof DowntownLayerVisibility) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSelectOnMap = useCallback(
    (target: SelectionTarget, focusCoords?: { x: number; y: number; zoom?: number }) => {
      setSelection(target);
      setActiveTab('details');
      if (focusCoords) {
        setFocusTargetSignal({
          ...focusCoords,
          tick: Date.now(),
        });
      }
    },
    []
  );

  const shortestPath = useMemo(() => {
    if (!routeStartId || !routeEndId || routeStartId === routeEndId) return null;
    return findDowntownRoute(routeStartId, routeEndId);
  }, [routeStartId, routeEndId]);

  const handlePickNodeForRoute = useCallback(
    (nodeId: string) => {
      if (routePickMode === 'start') {
        setRouteStartId(nodeId);
        setRouteEndId('');
        setRoutePickMode('end');
      } else if (routePickMode === 'end') {
        if (nodeId === routeStartId) return;
        setRouteEndId(nodeId);
        setRoutePickMode(null);
      }
    },
    [routePickMode, routeStartId]
  );

  const handleSwapRoute = useCallback(() => {
    setRouteStartId(routeEndId);
    setRouteEndId(routeStartId);
  }, [routeStartId, routeEndId]);

  const handleClearRoute = useCallback(() => {
    setRouteStartId('');
    setRouteEndId('');
    setRoutePickMode(null);
    setResetSignal((n) => n + 1);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F2] text-slate-900 lg:h-screen lg:overflow-hidden">
      {/* Górny pasek nawigacji — kontrakt 3 stref */}
      <header className="flex items-center justify-between gap-8 border-b border-[#E3DFD7] bg-white px-5 py-3">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setResetSignal((n) => n + 1);
            handleSelectOnMap({ kind: 'node', nodeId: 'n_rynek' });
          }}
          className="whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-slate-900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Racibórz · Śródmieście
        </a>

        <nav
          aria-label="Szybki wybór kluczowych punktów"
          className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
        >
          <button
            type="button"
            onClick={() =>
              handleSelectOnMap(
                { kind: 'node', nodeId: 'n_rynek' },
                { x: 895, y: 678, zoom: 1.65 }
              )
            }
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#4A2E8C] hover:underline underline-offset-4"
          >
            Rynek
          </button>
          <button
            type="button"
            onClick={() =>
              handleSelectOnMap(
                { kind: 'node', nodeId: 'n_rondo_zamkowe' },
                { x: 1045, y: 412, zoom: 1.65 }
              )
            }
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#9E2A5B] hover:underline underline-offset-4"
          >
            Rondo Zamkowe
          </button>
          <button
            type="button"
            onClick={() =>
              handleSelectOnMap(
                { kind: 'building', buildingId: 'bld_zamek' },
                { x: 960, y: 120, zoom: 1.65 }
              )
            }
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#4A2E8C] hover:underline underline-offset-4"
          >
            Zamek Piastowski
          </button>
          <button
            type="button"
            onClick={() =>
              handleSelectOnMap(
                { kind: 'node', nodeId: 'n_dworzec_pkp' },
                { x: 1372, y: 785, zoom: 1.65 }
              )
            }
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#9E2A5B] hover:underline underline-offset-4"
          >
            Dworzec PKP
          </button>
          <button
            type="button"
            onClick={() =>
              handleSelectOnMap(
                { kind: 'river' },
                { x: 1140, y: 262, zoom: 1.4 }
              )
            }
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#1E6087] hover:underline underline-offset-4"
          >
            Rzeka Odra
          </button>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('route')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#4A2E8C] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3A2270]"
          >
            <Route className="h-3.5 w-3.5" aria-hidden="true" />
            Planer trasy
          </button>
        </div>
      </header>

      {/* Główny układ: 72% schemat SVG śródmieścia + 28% panel informacyjny */}
      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:min-h-0 lg:grid-cols-[7.2fr_2.8fr]">
        <section
          aria-label="Schematyczna mapa sieciowa centrum Raciborza"
          className="h-[66vh] min-h-[480px] lg:h-full lg:min-h-0"
        >
          <DowntownMapSvg
            selection={selection}
            onSelect={handleSelectOnMap}
            layers={layers}
            onToggleLayer={handleToggleLayer}
            shortestPath={shortestPath}
            routeStartId={routeStartId}
            routeEndId={routeEndId}
            routePickMode={routePickMode}
            onPickNodeForRoute={handlePickNodeForRoute}
            resetSignal={resetSignal}
            focusTargetSignal={focusTargetSignal}
          />
        </section>

        <section
          aria-label="Panel obiektów, danych na żywo i planera tras"
          className="lg:min-h-0 lg:h-full"
        >
          <InfoPanel
            activeTab={activeTab}
            onTabChange={setActiveTab}
            selection={selection}
            onSelect={handleSelectOnMap}
            hydroStations={hydroStations}
            hydroLoading={hydroLoading}
            hydroError={hydroError}
            onRetryHydro={() => setHydroRetryTick((n) => n + 1)}
            weather={weather}
            weatherLoading={weatherLoading}
            weatherError={weatherError}
            onRetryWeather={() => setWeatherRetryTick((n) => n + 1)}
            wiki={wiki}
            wikiLoading={wikiLoading}
            wikiError={wikiError}
            onRetryWiki={() => setWikiRetryTick((n) => n + 1)}
            routeStartId={routeStartId}
            routeEndId={routeEndId}
            onChangeRouteStart={setRouteStartId}
            onChangeRouteEnd={setRouteEndId}
            onSwapRoute={handleSwapRoute}
            onClearRoute={handleClearRoute}
            routePickMode={routePickMode}
            onStartMapPick={() =>
              setRoutePickMode((curr) => (curr ? null : 'start'))
            }
            shortestPath={shortestPath}
          />
        </section>
      </main>
    </div>
  );
}
