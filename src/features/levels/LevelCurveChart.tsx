import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type LevelChartPoint = {
  timeMs: number;
  history: number | null;
  projection: number | null;
};

type LevelCurveChartProps = {
  points: LevelChartPoint[];
  bandLow: number;
  bandHigh: number;
  todayMs: number;
};

const dayLabel = (timeMs: number) =>
  new Date(timeMs).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

export function LevelCurveChart({
  points,
  bandLow,
  bandHigh,
  todayMs,
}: LevelCurveChartProps) {
  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 6, right: 6, bottom: 0, left: -14 }}>
          <defs>
            <linearGradient id="levelHistory" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F97316" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#F97316" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis
            dataKey="timeMs"
            type="number"
            scale="time"
            domain={["dataMin", "dataMax"]}
            tickFormatter={dayLabel}
            tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            minTickGap={48}
          />
          <YAxis
            tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${v}%`}
            domain={[0, "auto"]}
          />
          <Tooltip
            contentStyle={{
              background: "hsl(216 41% 7%)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              fontSize: 12,
            }}
            labelStyle={{ color: "rgba(255,255,255,0.6)" }}
            labelFormatter={(label) => dayLabel(Number(label))}
            formatter={(value, name) => [
              value === null || value === undefined
                ? "--"
                : `${Math.round(Number(value))}%`,
              name === "history" ? "Estimated level" : "Projected",
            ]}
          />
          <ReferenceArea
            y1={bandLow}
            y2={bandHigh}
            fill="#22D3EE"
            fillOpacity={0.06}
            stroke="#22D3EE"
            strokeOpacity={0.15}
          />
          <ReferenceLine
            x={todayMs}
            stroke="rgba(255,255,255,0.35)"
            strokeDasharray="2 4"
          />
          <Area
            dataKey="history"
            type="monotone"
            stroke="#F97316"
            strokeWidth={2}
            fill="url(#levelHistory)"
            dot={false}
            isAnimationActive={false}
            connectNulls={false}
          />
          <Area
            dataKey="projection"
            type="monotone"
            stroke="#F97316"
            strokeWidth={2}
            strokeDasharray="5 4"
            strokeOpacity={0.7}
            fill="none"
            dot={false}
            isAnimationActive={false}
            connectNulls={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
