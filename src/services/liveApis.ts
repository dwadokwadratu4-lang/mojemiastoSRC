export interface HydroStationData {
  idStacji: string;
  stacja: string;
  rzeka: string;
  stanWodyCm: number | null;
  dataPomiaru: string | null;
  stanOstrzegawczyCm: number | null;
  stanAlarmowyCm: number | null;
  przeplywM3s: number | null;
  kilometrRzeki: string | null;
  status: 'normal' | 'warning' | 'alarm' | 'unknown';
  statusLabel: string;
}

export interface WeatherData {
  temperatureC: number;
  windSpeedKmh: number;
  humidityPct: number;
  pressureHpa: number;
  weatherCode: number;
  conditionLabel: string;
  conditionKind: 'clear' | 'partly-cloudy' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';
  measuredAt: string;
}

export interface WikipediaSummary {
  title: string;
  extract: string;
  thumbnailUrl: string | null;
  pageUrl: string;
}

interface ImgwRawStation {
  id_stacji?: string;
  stacja?: string;
  rzeka?: string;
  stan_wody?: string | null;
  stan_wody_data_pomiaru?: string | null;
  stan_ostrzegawczy?: string | null;
  stan_alarmowy?: string | null;
  przeplyw?: string | null;
  kilometr_biegu_rzeki?: string | null;
}

function normalizeStationName(name: string): string {
  return name.toLowerCase().replace(/[-\s]+/g, ' ').trim();
}

const TARGET_STATIONS = new Set([
  'chałupki',
  'krzyżanowice',
  'racibórz miedonia',
]);

function parseNullableNumber(val: string | null | undefined): number | null {
  if (val === null || val === undefined || val === '') return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}

export async function fetchOdraHydroData(signal?: AbortSignal): Promise<HydroStationData[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  if (signal) {
    signal.addEventListener('abort', () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch('https://danepubliczne.imgw.pl/api/data/hydro/', {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`IMGW-PIB HTTP ${response.status}`);
    }
    const raw: ImgwRawStation[] = await response.json();
    if (!Array.isArray(raw)) {
      throw new Error('Nieprawidłowy format odpowiedzi IMGW-PIB');
    }

    const filtered = raw.filter((item) => {
      if (!item.rzeka || !item.stacja) return false;
      const riverOk = item.rzeka.toLowerCase().includes('odra');
      const stationOk = TARGET_STATIONS.has(normalizeStationName(item.stacja));
      return riverOk && stationOk;
    });

    // Sortuj z biegiem rzeki: Chałupki -> Krzyżanowice -> Racibórz Miedonia
    const order = ['chałupki', 'krzyżanowice', 'racibórz miedonia'];
    filtered.sort(
      (a, b) =>
        order.indexOf(normalizeStationName(a.stacja || '')) -
        order.indexOf(normalizeStationName(b.stacja || ''))
    );

    return filtered.map((item) => {
      const level = parseNullableNumber(item.stan_wody);
      const warn = parseNullableNumber(item.stan_ostrzegawczy);
      const alarm = parseNullableNumber(item.stan_alarmowy);
      const flow = parseNullableNumber(item.przeplyw);

      let status: HydroStationData['status'] = 'unknown';
      let statusLabel = 'Brak oceny';

      if (level !== null) {
        if (alarm !== null && level >= alarm) {
          status = 'alarm';
          statusLabel = 'Stan alarmowy';
        } else if (warn !== null && level >= warn) {
          status = 'warning';
          statusLabel = 'Stan ostrzegawczy';
        } else {
          status = 'normal';
          statusLabel = 'Stan w normie';
        }
      }

      return {
        idStacji: item.id_stacji || '',
        stacja: item.stacja || '',
        rzeka: item.rzeka || 'Odra',
        stanWodyCm: level,
        dataPomiaru: item.stan_wody_data_pomiaru || null,
        stanOstrzegawczyCm: warn,
        stanAlarmowyCm: alarm,
        przeplywM3s: flow,
        kilometrRzeki: item.kilometr_biegu_rzeki || null,
        status,
        statusLabel,
      };
    });
  } finally {
    clearTimeout(timeout);
  }
}

function decodeWmoWeather(code: number): {
  label: string;
  kind: WeatherData['conditionKind'];
} {
  if (code === 0) return { label: 'Bezchmurnie', kind: 'clear' };
  if (code === 1) return { label: 'Przeważnie pogodnie', kind: 'clear' };
  if (code === 2) return { label: 'Częściowe zachmurzenie', kind: 'partly-cloudy' };
  if (code === 3) return { label: 'Pochmurno', kind: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Mgła lub zamglenie', kind: 'fog' };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Mżawka', kind: 'rain' };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: 'Opady deszczu', kind: 'rain' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Opady śniegu', kind: 'snow' };
  if ([95, 96, 99].includes(code)) return { label: 'Burza', kind: 'storm' };
  return { label: 'Zmienne warunki', kind: 'partly-cloudy' };
}

const weatherCache = new Map<string, WeatherData>();

export async function fetchOpenMeteoWeather(
  lat: number,
  lon: number,
  signal?: AbortSignal
): Promise<WeatherData> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const cached = weatherCache.get(key);
  if (cached) return cached;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure&timezone=Europe%2FWarsaw`;
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Open-Meteo HTTP ${response.status}`);
  }
  const data = await response.json();
  const current = data?.current;
  if (!current) {
    throw new Error('Brak bieżących danych pogodowych');
  }

  const decoded = decodeWmoWeather(Number(current.weather_code ?? 2));
  const result: WeatherData = {
    temperatureC: Number(current.temperature_2m),
    windSpeedKmh: Number(current.wind_speed_10m),
    humidityPct: Number(current.relative_humidity_2m),
    pressureHpa: Number(current.surface_pressure),
    weatherCode: Number(current.weather_code ?? 0),
    conditionLabel: decoded.label,
    conditionKind: decoded.kind,
    measuredAt: String(current.time || ''),
  };

  weatherCache.set(key, result);
  return result;
}

const wikiCache = new Map<string, WikipediaSummary>();

export async function fetchWikipediaSummary(
  wikiTitle: string,
  signal?: AbortSignal
): Promise<WikipediaSummary> {
  const cached = wikiCache.get(wikiTitle);
  if (cached) return cached;

  const url =
    `https://pl.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
    `&prop=extracts|pageimages|info&inprop=url&exintro=1&explaintext=1&pithumbsize=640&redirects=1` +
    `&titles=${encodeURIComponent(wikiTitle)}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Wikipedia API HTTP ${response.status}`);
  }
  const data = await response.json();
  const pages = data?.query?.pages;
  if (!pages || typeof pages !== 'object') {
    throw new Error('Brak artykułu w Wikipedii');
  }

  const page = Object.values(pages)[0] as {
    title?: string;
    extract?: string;
    missing?: string;
    thumbnail?: { source?: string };
    fullurl?: string;
  };

  if (!page || page.missing !== undefined) {
    throw new Error(`Nie znaleziono hasła „${wikiTitle}”`);
  }

  const rawExtract = (page.extract || '').trim();
  const shortExtract =
    rawExtract.length > 460
      ? rawExtract.slice(0, 457).replace(/\s+\S*$/, '') + '…'
      : rawExtract;

  const summary: WikipediaSummary = {
    title: page.title || wikiTitle,
    extract: shortExtract || 'Brak opisu wstępnego dla wybranego obiektu.',
    thumbnailUrl: page.thumbnail?.source || null,
    pageUrl:
      page.fullurl ||
      `https://pl.wikipedia.org/wiki/${encodeURIComponent(wikiTitle.replace(/ /g, '_'))}`,
  };

  wikiCache.set(wikiTitle, summary);
  return summary;
}
