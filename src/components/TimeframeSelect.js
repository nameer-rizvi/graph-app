"use client";
import { useContext, useState, useEffect } from "react";
import simpul from "simpul";
import { DataContext } from "../providers";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Radio from "@mui/material/Radio";
import { TimeframeSelectCustom } from "./TimeframeSelectCustom";

export function TimeframeSelect() {
  const data = useContext(DataContext);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [frequency, setFrequency] = useState("year");

  useEffect(() => {
    if (
      frequency &&
      simpul.isDate(startDate) &&
      ((simpul.isDate(endDate) && new Date(startDate) < new Date(endDate)) ||
        !endDate)
    ) {
      const value = ["custom", startDate, endDate, frequency].join(",");
      data.timeframe.update(value);
    }
  }, [startDate, endDate, frequency]);

  if (!data.isReady) return;

  function updateTimeframe(e) {
    if (e.target.value === "custom") {
      setIsModalOpen(true);
    } else {
      data.timeframe.update(e.target.value);
    }
  }

  function handleClick(e) {
    if (e.target.value === "custom") setIsModalOpen(true);
  }

  const timeframes = [
    { label: "Day", value: "day" },
    { label: "Week [1]", value: "week" },
    { label: "Week [2]", value: "week2" },
    { label: "Year [1]", value: "year" },
    { label: "Year [5]", value: "year5" },
    { label: "Year [10]", value: "year10" },
    { label: "Year [20]", value: "year20" },
    { label: "Year [50]", value: "year50" },
    { label: "Custom", value: "custom" },
  ];

  return (
    <>
      <FormControl sx={{ flexDirection: "row", alignItems: "center" }}>
        <FormLabel id="radio-buttons-group-label" sx={{ marginRight: 3 }}>
          Timeframe
        </FormLabel>
        <RadioGroup
          row
          aria-labelledby="radio-buttons-group-label"
          name="row-radio-buttons-group"
          onChange={updateTimeframe}
          value={
            data.timeframe.value.startsWith("custom")
              ? "custom"
              : data.timeframe.value || data.timeframe.defaultValue
          }
          sx={{ flexWrap: "unset", overflowX: "scroll" }}
        >
          {timeframes.map((t) => (
            <FormControlLabel
              key={t.value}
              value={t.value}
              label={t.label}
              control={<Radio />}
              sx={{ minWidth: "max-content" }}
              onClick={handleClick}
            />
          ))}
        </RadioGroup>
      </FormControl>
      <TimeframeSelectCustom
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        startDate={startDate}
        endDate={endDate}
        frequency={frequency}
        setStartDate={setStartDate}
        setEndDate={setEndDate}
        setFrequency={setFrequency}
      />
    </>
  );
}
