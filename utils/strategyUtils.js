const strategyConfig = require("../config/strategyConfig");

function detectOBFormation(candles) {
  if (!Array.isArray(candles) || candles.length < 3) {
    return null;
  }

  const [first, second, third] = candles.slice(-3);

  const bullish =
    first.close < first.open &&
    second.close > second.open &&
    third.close > third.open &&
    third.low > first.high;

  if (bullish && strategyConfig.bullish.fvgRequired) {
    return {
      direction: "bullish",
      orderBlock: first,
      fvg: {
        low: first.high,
        high: third.low,
      },
    };
  }

  const bearish =
    first.close > first.open &&
    second.close < second.open &&
    third.close < third.open &&
    third.high < first.low;

  if (bearish && strategyConfig.bearish.fvgRequired) {
    return {
      direction: "bearish",
      orderBlock: first,
      fvg: {
        low: third.high,
        high: first.low,
      },
    };
  }

  return null;
}

function hasOBBeenTouched(orderBlock, candle) {
  return candle.low <= orderBlock.high &&
         candle.high >= orderBlock.low;
}
module.exports = { detectOBFormation, hasOBBeenTouched  };