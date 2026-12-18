
import { useState } from "react";
import { TrendingUp } from "lucide-react";

const chartData = {
  "7 days": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    values: [25, 48, 38, 68, 52, 85, 72],
    total: "₹48,250",
  },
  "30 days": {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    values: [38, 65, 52, 90],
    total: "₹1,84,500",
  },
  "12 months": {
    labels: ["Jan", "Mar", "May", "Jul", "Sep", "Nov"],
    values: [30, 45, 55, 42, 75, 92],
    total: "₹12,45,800",
  },
};

function SalesChart() {
  const [period, setPeriod] = useState("7 days");
  const data = chartData[period];

  const points = data.values
    .map((value, index) => {
      const x = 40 + (index * 720) / (data.values.length - 1);
      const y = 190 - value * 1.65;
      return `${x},${y}`;
    })
    .join(" ");

  const areaPoints = `40,200 ${points} 760,200`;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-#111827">
            Sales Overview
          </h3>
          <p className="mt-1 text-sm text-gray-400">
            Sample revenue performance
          </p>

          <div className="mt-4 flex items-center gap-2">
            <p className="text-2xl font-bold text-#111827">
              {data.total}
            </p>
            <span className="flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
              <TrendingUp size={13} />
              12.8%
            </span>
          </div>
        </div>

        <select
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 outline-none focus:border-#c49a50"
          aria-label="Sales chart period"
        >
          {Object.keys(chartData).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-7 w-full overflow-hidden">
        <svg
          viewBox="0 0 800 230"
          role="img"
          aria-label={`Illustrative sales trend for ${period}`}
          className="h-auto w-full"
        >
          {[40, 80, 120, 160, 200].map((y) => (
            <line
              key={y}
              x1="40"
              y1={y}
              x2="760"
              y2={y}
              stroke="#eeeeee"
              strokeDasharray="5 6"
            />
          ))}

          <polygon
            points={areaPoints}
            fill="#c49a50"
            opacity="0.12"
          />

          <polyline
            points={points}
            fill="none"
            stroke="#c49a50"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {data.values.map((value, index) => {
            const x = 40 + (index * 720) / (data.values.length - 1);
            const y = 190 - value * 1.65;

            return (
              <circle
                key={`${period}-${index}`}
                cx={x}
                cy={y}
                r="5"
                fill="#ffffff"
                stroke="#c49a50"
                strokeWidth="3"
              />
            );
          })}

          {data.labels.map((label, index) => {
            const x = 40 + (index * 720) / (data.labels.length - 1);

            return (
              <text
                key={label}
                x={x}
                y="222"
                fill="#9ca3af"
                fontSize="12"
                textAnchor="middle"
              >
                {label}
              </text>
            );
          })}
        </svg>
      </div>

      <p className="mt-2 text-xs text-gray-400">
        Illustrative figures only — live sales data will be connected later.
      </p>
    </div>
  );
}

export default SalesChart;
