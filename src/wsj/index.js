import * as utils from "../utils";
import { autocomplete } from "./autocomplete";
import futures from "./futures.json";
import pricehistory from "pricehistory";
import { payloadKeys } from "./payloadKeys";
import { correctChartDatetimeEnd } from "./correctChartDatetimeEnd";
import { math, isNumber } from "@nameer/utils";
import { injectPriceLevels } from "./injectPriceLevels";
import { injectTradeSma } from "./injectTradeSma";
import settings from "./settings.json";

const seriesKeyCache = new Map();

export async function wsj(_symbol, timeframe, extras) {
  const symbol = utils.cleanSymbol(_symbol);

  if (!symbol) {
    throw new Error("Symbol is required");
  }

  if (seriesKeyCache.get(symbol) === null) {
    throw new Error("Symbol is not supported");
  }

  const urlString = "https://api.wsj.net/api/michelangelo/timeseries/history";

  const url = new URL(urlString);

  const seriesKey =
    symbol === "BTCUSD"
      ? "CRYPTOCURRENCY/US/KRAKEN/BTCUSD"
      : seriesKeyCache.get(symbol) || `STOCK/US//${symbol}`;

  const option = {
    headers: {
      Accept: "application/json",
      "Dylan2010.EntitlementToken": "57494d5ed7ad44af85bc59a51dd87c90",
    },
  };

  const custom = timeframe.startsWith("custom") ? timeframe.split(",") : [];

  const step2Key = custom[3] || timeframe || "year";

  const step2 = {
    day: "PT5M",
    week: "PT15M",
    week2: "PT30M",
    year: "P1D",
    year5: "P7D",
    year10: "P14D",
    year20: "P1M",
    year50: "P2M",
  }[step2Key];

  const timeframe2 = {
    day: "D1",
    week: "D5",
    week2: "D10",
    year: "P1Y",
    year5: "P5Y",
    year10: "P10Y",
    year20: "P20Y",
    year50: "P50Y",
  }[timeframe || "year"];

  url.search = new URLSearchParams({
    ckey: "57494d5ed7",
    json: JSON.stringify({
      EntitlementToken: option.headers["Dylan2010.EntitlementToken"],
      Step: step2,
      timeframe: custom.length === 4 ? "custom" : timeframe2,
      startDate: custom[1]
        ? new Date(`${custom[1]} 7:00:00 PM`).getTime()
        : undefined,
      endDate: custom[2]
        ? new Date(`${custom[2]}, 7:00:00 PM`).getTime()
        : undefined,
      ShowPreMarket: true,
      ShowAfterHours: true,
      FilterClosedPoints: true,
      FilterNullSlots: true,
      IncludeClosedSlots: false,
      IncludeCurrentQuotes: false,
      IncludeMockTick: true,
      IncludeOfficialClose: true,
      InjectOpen: false,
      ResetTodaysAfterHoursPercentChange: false,
      UseExtendedtimeframe: true,
      WantPriorClose: true,
      Series: [
        {
          Key: seriesKey,
          Dialect: "Charting",
          Kind: "Ticker",
          SeriesId: "s1",
          DataTypes: ["Open", "High", "Low", "Last"],
          Indicators: [
            {
              Kind: "Volume",
              SeriesId: "i2",
              Parameters: [],
            },
          ],
        },
      ],
    }),
  });

  let response = await fetch(url, option);

  let json = await response.json();

  if (json.error?.toLowerCase().includes("unknown instrument")) {
    const seriesKey2 = await autocomplete(symbol);
    if (seriesKey2) {
      let urlSearchParamJson = url.searchParams.get("json");
      urlSearchParamJson = urlSearchParamJson.replace(seriesKey, seriesKey2);
      url.searchParams.set("json", urlSearchParamJson);
      response = await fetch(url, option);
      json = await response.json();
      if (!json.error) {
        seriesKeyCache.set(symbol, seriesKey2);
      } else {
        seriesKeyCache.set(symbol, null);
        throw new Error("Symbol not supported.");
      }
    } else {
      seriesKeyCache.set(symbol, null);
      throw new Error("Symbol not supported.");
    }
  }

  if (json.error) throw new Error(json.error);

  if (!json.Series) throw new Error("Series does not exist.");

  const data = {
    djId: json.Series[0].DjId,
    symbol: json.Series[0].Ticker,
    name: json.Series[0].CommonName,
    type: json.Series[0].InstrumentType,
    country: json.Series[0].CountryCode,
    series: [],
    step: step2,
    timeframe: step2Key,
    basePrice: json.Series[0].ExtraData.find((i) => {
      return i.Name === "PriorClose" || i.Name === "PriorOpen";
    })?.Value,
    isCurrency:
      json.Series[0].InstrumentType.toLowerCase().includes("currency"),
    isCrypto: json.Series[0].InstrumentType.toLowerCase() === "cryptocurrency",
    isFutures: json.Series[0].InstrumentType.toLowerCase() === "future",
    volume: 0,
    volumeValue: 0,
  };

  if (data.isFutures) {
    data.future = futures.find((f) => f.wsj === symbol.replace("00", ""));
  }

  for (let i = 0; i < (json.TimeInfo.Ticks || []).length; i++) {
    data.series.push({
      datetime: json.TimeInfo.Ticks[i],
      open: json.Series[0].DataPoints[i][0],
      high: json.Series[0].DataPoints[i][1],
      low: json.Series[0].DataPoints[i][2],
      close: json.Series[0].DataPoints[i][3],
      volume: json.Series[1].DataPoints[i][0],
    });
  }

  const isSma20 = ["year10", "year20", "year50"].includes(step2Key);

  data.series = pricehistory(data.series, {
    basePrice: data.basePrice,
    leverage: +_symbol.trim().split(" ").slice(-1)[0].trim() || undefined,
    price: true,
    phase: true,
    pressure: true,
    ema: settings.ema,
    fibonacci: settings.fibonacci,
    color: settings.color,
    anchor: [0],
    sma: isSma20 ? [100, 20] : [200, 50],
    normalize: ["volume", "volumeValue", "priceRangeDiff"],
    signal: [
      [
        isSma20 ? "sma20PriceMean" : "sma50PriceMean",
        "priceHigh",
        "priceLow",
        "priceClose",
        "priceMean",
      ],
    ],
    ...extras,
  });

  data.last = { ...data.series[data.series.length - 1] };

  data.last.volumeTrend = math.change.symbol(
    data.series[data.series.length - 2]?.volume,
    data.last.volume,
  );

  if (settings.priceLevels) injectPriceLevels(data.series);

  if (isNumber(settings.tradeSma)) injectTradeSma(data.series);

  for (let i = 0; i < data.series.length; i++) {
    const curr = data.series[i] || {};
    data.volume += curr.volume ?? 0;
    data.volumeValue += curr.volumeValue ?? 0;
    for (const key in curr) if (!payloadKeys.includes(key)) delete curr[key];
  }

  if (timeframe === "day") correctChartDatetimeEnd(data);

  return data;
}
