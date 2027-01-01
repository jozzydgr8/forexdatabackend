function getIntervalSeconds(interval) {
  if (typeof interval === "number") {
    if (!Number.isFinite(interval) || interval <= 0) {
      throw new RangeError("A positive interval in minutes is required.");
    }

    return interval * 60;
  }

  if (typeof interval !== "string") {
    throw new TypeError("Interval must be a number of minutes or a Twelve Data interval string.");
  }

  const match = /^([1-9]\d*)(min|h|day|week)$/.exec(interval.trim().toLowerCase());
  if (!match) {
    throw new RangeError(`Unsupported candle interval: ${interval}`);
  }

  const amount = Number(match[1]);
  const unitSeconds = {
    min: 60,
    h: 60 * 60,
    day: 24 * 60 * 60,
    week: 7 * 24 * 60 * 60,
  }[match[2]];
  const intervalSeconds = amount * unitSeconds;

  if (!Number.isSafeInteger(intervalSeconds)) {
    throw new RangeError("Candle interval is too large.");
  }

  return intervalSeconds;
}

function isCandleClosed(candle, interval) {
  if (!candle || !Number.isFinite(candle.time) || candle.time < 0) {
    throw new TypeError("candle.time must be a non-negative Unix timestamp in seconds.");
  }

  const candleDuration = getIntervalSeconds(interval);
  const currentTime = Math.floor(Date.now() / 1000);
  const bufferSeconds = 5;

  return currentTime >= candle.time + candleDuration + bufferSeconds;
}

function getClosedCandles(candles, interval) {
  return candles.filter((candle) => isCandleClosed(candle, interval));
}

module.exports = { getIntervalSeconds, isCandleClosed, getClosedCandles };