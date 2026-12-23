import { ShotVideo } from "@/components/ShotVideo";
import data from "@/content/vayucast.json";
import type { Shot } from "@/content/projects";
import { AQI_CITIES, aqiBand } from "@/lib/aqi";

const cities = data.cities as unknown as Record<string, { days: { date: string; aqi: number }[] }>;

/** VayuCast's picture is its own output: the next-day forecast for each city, refreshed at every build. */
function ForecastTiles() {
  const list = AQI_CITIES.filter((c) => cities[c]?.days[0]).map((c) => ({ name: c[0].toUpperCase() + c.slice(1), ...cities[c].days[0] }));
  const date = new Date(`${list[0].date}T12:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <div className="forecast">
      <p className="forecast-head"><span>AQI forecast</span><span>{date}</span></p>
      <ul>
        {list.map((c) => {
          const b = aqiBand(c.aqi);
          return (
            <li key={c.name}>
              <span>{c.name}</span>
              <strong>{c.aqi}</strong>
              <em><i style={{ background: b.bg }} aria-hidden="true" />{b.name}</em>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** One picture of a project, on its card or in its case study. */
export function ProjectShot({ shot }: { shot: Shot }) {
  if (shot.kind === "forecast") return <ForecastTiles />;
  if (shot.kind === "video") return <ShotVideo src={shot.src} poster={shot.poster} alt={shot.alt} />;
  return <img src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} loading="lazy" decoding="async" style={shot.focus ? { objectPosition: shot.focus } : undefined} />;
}
