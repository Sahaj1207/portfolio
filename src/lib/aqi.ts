/** India's CPCB AQI categories, with text colours that keep contrast on each chip. */
export const AQI_BANDS = [
  { max: 50, name: "Good", bg: "#55a84f", ink: "#0b1a09" },
  { max: 100, name: "Satisfactory", bg: "#a3c853", ink: "#142007" },
  { max: 200, name: "Moderate", bg: "#f6dd3b", ink: "#2a2400" },
  { max: 300, name: "Poor", bg: "#f29c33", ink: "#2b1600" },
  { max: 400, name: "Very poor", bg: "#e93f33", ink: "#ffffff" },
  { max: 500, name: "Severe", bg: "#af2d24", ink: "#ffffff" },
];

export const aqiBand = (aqi: number) => AQI_BANDS.find((b) => aqi <= b.max) ?? AQI_BANDS[AQI_BANDS.length - 1];

/** VayuCast's nine cities, in the order the dashboard lists them. */
export const AQI_CITIES = ["belagavi", "kolhapur", "pune", "mumbai", "bengaluru", "hyderabad", "kurnool", "lucknow", "delhi"];
