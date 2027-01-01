const test = require("node:test");
const assert = require("node:assert/strict");
const { detectOBFormation, hasOBBeenTouched } = require("../utils/strategyUtils");

test("detects a bullish OB with a bullish FVG", () => {
  const candles = [
    { open: 1.105, high: 1.106, low: 1.104, close: 1.1045 },
    { open: 1.106, high: 1.109, low: 1.1055, close: 1.108 },
    { open: 1.109, high: 1.112, low: 1.107, close: 1.111 },
  ];

  assert.deepEqual(detectOBFormation(candles), {
    direction: "bullish",
    orderBlock: candles[0],
    fvg: { low: 1.106, high: 1.107 },
  });
});

test("detects a bearish OB with a bearish FVG", () => {
  const candles = [
    { open: 1.106, high: 1.109, low: 1.105, close: 1.108 },
    { open: 1.107, high: 1.1075, low: 1.1035, close: 1.104 },
    { open: 1.104, high: 1.1045, low: 1.101, close: 1.102 },
  ];

  assert.deepEqual(detectOBFormation(candles), {
    direction: "bearish",
    orderBlock: candles[0],
    fvg: { low: 1.1045, high: 1.105 },
  });
});

test("does not detect a bullish formation without an FVG", () => {
  const candles = [
    { open: 1.105, high: 1.106, low: 1.104, close: 1.1045 },
    { open: 1.106, high: 1.109, low: 1.1055, close: 1.108 },
    { open: 1.109, high: 1.112, low: 1.106, close: 1.111 },
  ];

  assert.equal(detectOBFormation(candles), null);
});

test("returns null when fewer than three candles are provided", () => {
  assert.equal(detectOBFormation([]), null);
  assert.equal(
    detectOBFormation([
      { open: 1.105, high: 1.106, low: 1.104, close: 1.1045 },
      { open: 1.106, high: 1.109, low: 1.1055, close: 1.108 },
    ]),
    null,
  );
});

test("detects even a slight wick touching the OB", () => {
  const orderBlock = { low: 1.1, high: 1.105 };
  const candle = { low: 1.1049, high: 1.107 };

  assert.equal(hasOBBeenTouched(orderBlock, candle), true);
});

test("returns false when price stays completely outside the OB", () => {
  const orderBlock = { low: 1.1, high: 1.105 };
  const candle = { low: 1.106, high: 1.108 };

  assert.equal(hasOBBeenTouched(orderBlock, candle), false);
});