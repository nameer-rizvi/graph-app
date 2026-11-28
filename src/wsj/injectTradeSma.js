import settings from "./settings.json";

export const keys = ["volumeN", "volumeValueN", "priceRangeDiffN"];

export function injectTradeSma(series = []) {
  const windows = Object.fromEntries(
    keys.map((key) => [key, { values: [], sum: 0 }]),
  );

  for (const candle of series) {
    for (const key of keys) {
      const rawValue = candle[key];

      const win = windows[key];

      if (typeof rawValue !== "number" || Number.isNaN(rawValue)) {
        candle[key] = null;
        continue;
      }

      win.values.push(rawValue);

      win.sum += rawValue;

      if (win.values.length > settings.tradeSma) {
        win.sum -= win.values.shift();
      }

      candle[key] =
        win.values.length === settings.tradeSma
          ? win.sum / settings.tradeSma
          : null;
    }
  }
}
