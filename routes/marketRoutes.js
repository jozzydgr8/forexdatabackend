const express = require("express");
const { fetchCandles } = require("../services/marketDataService");
const { getClosedCandles } = require("../utils/candleUtils");

const router = express.Router();

router.get("/candles", async (req, res) => {
  const { symbol, interval } = req.query;

  if (typeof symbol !== "string" || !symbol.trim()) {
    return res.status(400).json({ error: "A currency pair symbol is required." });
  }

  if (typeof interval !== "string" || !interval.trim()) {
    return res.status(400).json({ error: "A candle interval is required." });
  }

  const rawOutputsize = req.query.outputsize;
  if (
    rawOutputsize !== undefined &&
    (typeof rawOutputsize !== "string" || !/^\d+$/.test(rawOutputsize))
  ) {
    return res.status(400).json({ error: "outputsize must be a positive integer." });
  }

  const outputsize = rawOutputsize === undefined ? 100 : Number(rawOutputsize);

  try {
    const fetchedCandles = await fetchCandles({
      symbol,
      interval,
      outputsize,
    });
    const candles = getClosedCandles(fetchedCandles, interval);

    return res.json({
      symbol: symbol.trim(),
      interval: interval.trim(),
      candles,
    });
  } catch (error) {
    const status =
      error instanceof TypeError || error instanceof RangeError
        ? 400
        : error.message === "TWELVE_API_KEY is not set."
          ? 500
          : 502;

    return res.status(status).json({ error: error.message });
  }
});

module.exports = router;