const axios = require("axios");
const BASE_URL = require("../config/marketData");

const MAX_OUTPUTSIZE = 5000;

async function fetchCandles({ symbol, interval, outputsize = 100 }) {
  if (typeof symbol !== "string" || !symbol.trim()) {
    throw new TypeError("A currency pair symbol is required.");
  }

  if (typeof interval !== "string" || !interval.trim()) {
    throw new TypeError("A candle interval is required.");
  }

  if (!Number.isInteger(outputsize) || outputsize < 1 || outputsize > MAX_OUTPUTSIZE) {
    throw new RangeError(`outputsize must be an integer between 1 and ${MAX_OUTPUTSIZE}.`);
  }

  const apiKey = process.env.TWELVE_API_KEY;
  if (!apiKey) {
    throw new Error("TWELVE_API_KEY is not set.");
  }

  const response = await axios.get(`${BASE_URL}/time_series`, {
    params: {
      apikey: apiKey,
      interval: interval.trim(),
      outputsize,
      symbol: symbol.trim(),
      timezone: "UTC",
    },
    timeout: 10000,
  });

  const data = response.data;
  if (data?.status === "error" || !Array.isArray(data?.values)) {
    throw new Error(data?.message || "Twelve Data returned an invalid candle response.");
  }

  const candles = data.values.map((value) => {
    const timestamp = Date.parse(`${value.datetime.replace(" ", "T")}Z`);
    const candle = {
      time: Math.floor(timestamp / 1000),
      open: Number(value.open),
      high: Number(value.high),
      low: Number(value.low),
      close: Number(value.close),
    };

    if (
      !Number.isFinite(timestamp) ||
      !Number.isFinite(candle.open) ||
      !Number.isFinite(candle.high) ||
      !Number.isFinite(candle.low) ||
      !Number.isFinite(candle.close)
    ) {
      throw new Error("Twelve Data returned a candle with invalid values.");
    }

    return candle;
  });

  return candles.sort((a, b) => a.time - b.time);
}

module.exports = { fetchCandles };
