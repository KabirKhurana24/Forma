import { useState } from "react";
import { Row, period, total, usd, date } from "./data";
export function Curve({
  values,
  color,
  id,
  max,
  width,
  height,
}: {
  values: number[];
  color: string;
  id: string;
  max: number;
  width: number;
  height: number;
}) {
  const step = width / (values.length - 1);
  const ys = values.map((v) => height - (v / max) * height);
  const d = ys.reduce(
    (s, y, i) =>
      i
        ? s +
          " C" +
          (i - 0.56) * step +
          " " +
          ys[i - 1] +
          "," +
          (i - 0.44) * step +
          " " +
          y +
          "," +
          i * step +
          " " +
          y
        : "M0 " + y,
    "",
  );
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".19" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + " V" + height + " H0Z"} fill={"url(#" + id + ")"} />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={height > 50 ? 2.8 : 2}
        vectorEffect="non-scaling-stroke"
      />
    </>
  );
}
export function Chart({ rows }: { rows: Row[] }) {
  const [days, set] = useState(180),
    [hover, show] = useState(-1);
  const groups = Array.from({ length: 18 }, (_, i) =>
    period(rows, days / 18, ((17 - i) * days) / 18),
  );
  const series = ["Income", "Expense"].map((t) =>
    groups.map((g) => total(g, t)),
  );
  const max = Math.max(
    4000,
    Math.ceil(Math.max(...series.flat()) / 4000) * 4000,
  );
  return (
    <article className="graph">
      <div className="flex">
        <h2>Cash flow</h2>
        <select
          aria-label="Cash flow range"
          value={days}
          onChange={(e) => set(+e.target.value)}
        >
          {[90, 180, 360].map((d) => (
            <option key={d} value={d}>
              Last {d / 30} months
            </option>
          ))}
        </select>
      </div>
      <div className="legend">
        <span>Income</span>
        <span>Expenses</span>
      </div>
      <div
        className="plot"
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          show(
            Math.max(
              0,
              Math.min(
                17,
                Math.round(((e.clientX - box.left) / box.width) * 17),
              ),
            ),
          );
        }}
        onPointerLeave={() => show(-1)}
      >
        {[4, 3, 2, 1, 0].map((i) => (
          <div key={i} className="gridline">
            <small>
              ${(i * max) / 4000}
              {i ? "k" : ""}
            </small>
          </div>
        ))}
        <svg viewBox="0 0 680 200" preserveAspectRatio="none">
          {series.map((s, i) => (
            <Curve
              key={i}
              values={s}
              color={i ? "#14b89a" : "#7051f5"}
              max={max}
              id={"series" + i}
              width={680}
              height={200}
            />
          ))}
        </svg>
        {hover >= 0 && (
          <div className="cursor" style={{ left: (hover * 100) / 17 + "%" }}>
            <div style={{ right: hover > 9 ? 6 : "auto" }}>
              {date((-(17 - hover) * days) / 18)}
              <br />
              Income {usd(series[0][hover])}
              <br />
              Expenses {usd(series[1][hover])}
            </div>
          </div>
        )}
      </div>
      <div className="axis">
        {[5, 4, 3, 2, 1, 0].map((i) => (
          <span key={i}>
            {new Date(date((-i * days) / 6 - 7)).toLocaleString("en-US", {
              month: "short",
              day: days === 90 ? "numeric" : undefined,
              timeZone: "UTC",
            })}
          </span>
        ))}
      </div>
    </article>
  );
}
