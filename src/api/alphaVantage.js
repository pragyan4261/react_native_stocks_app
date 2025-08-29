import Constants from "expo-constants";
import { getCached, setCached } from "@/utils/cache";

const BASE = "https://www.alphavantage.co/query";

const API_KEY =
  process.env.ALPHA_VANTAGE_KEY ??
  Constants?.expoConfig?.extra?.alphaVantageKey ??
  "";

function ensureKey() {
  if (!API_KEY) {
    throw new Error("Missing Alpha Vantage API key");
  }
}

async function fetchJson(url, { timeoutMs = 8000 } = {}) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: ctrl.signal });
    const json = await res.json();

    if (json?.Note || json?.Information || json?.["Error Message"]) {
      const err = new Error(
        json.Note ||
          json.Information ||
          json["Error Message"] ||
          "Alpha Vantage error"
      );
      err.upstream = json;
      err.isRateLimit = Boolean(json?.Note || json?.Information);
      throw err;
    }
    return json;
  } finally {
    clearTimeout(id);
  }
}

async function call(fn, params = {}, ttlMs = 5 * 60 * 1000, opts = {}) {
  ensureKey();

  const {
    retries = 1,
    backoffMs = 600,
    fastOnRateLimit = true,
    timeoutMs = 8000,
  } = opts;

  const query = { function: fn, ...params };
  const qsWithKey = new URLSearchParams({
    ...query,
    apikey: API_KEY,
  }).toString();
  const url = `${BASE}?${qsWithKey}`;
  const cacheKey = new URLSearchParams(query).toString();

  const cached = await getCached(cacheKey);
  if (cached) return cached;

  for (let i = 0; i <= retries; i++) {
    try {
      const data = await fetchJson(url, { timeoutMs });
      await setCached(cacheKey, data, ttlMs);
      return data;
    } catch (e) {
      if (e?.isRateLimit && fastOnRateLimit) {
        e.message =
          "API limit reached (Alpha Vantage free tier). Please wait for next day to have a look";
        throw e;
      }
      if (i === retries) throw e;
      await new Promise((r) => setTimeout(r, backoffMs * Math.pow(2, i)));
    }
  }
}

export async function getTopGainersLosers() {
  return call("TOP_GAINERS_LOSERS", {}, 5 * 60 * 1000, { retries: 0 });
}

export async function searchSymbol(keywords) {
  return call("SYMBOL_SEARCH", { keywords }, 30 * 60 * 1000, { retries: 0 });
}

export async function getOverview(symbol) {
  return call("OVERVIEW", { symbol }, 24 * 60 * 60 * 1000, { retries: 0 });
}

export async function getDaily(symbol) {
  return call(
    "TIME_SERIES_DAILY",
    { symbol, outputsize: "compact" },
    15 * 60 * 1000,
    { retries: 0 }
  );
}
