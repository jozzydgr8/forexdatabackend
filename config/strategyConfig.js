module.exports = Object.freeze({
  bullish: {
    fvgRequired: true,
    invalidateIfOBTouchedBeforeBOS: true,
    bosDirection: "high",
  },

  bearish: {
    fvgRequired: true,
    invalidateIfOBTouchedBeforeBOS: true,
    bosDirection: "low",
  },
});