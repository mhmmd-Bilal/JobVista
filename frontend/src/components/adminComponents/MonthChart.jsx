import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { SERIES } from "./chartColors";

/** Donut of the selected month's sign-ups and posts. `details` arrives already filtered to that month. */
function PieChartUi({ details }) {
  const data = SERIES.map((s) => ({ name: s.label, key: s.key, color: s.color, count: details?.[s.key]?.length || 0 }));
  const total = data.reduce((n, d) => n + d.count, 0);

  return (
    <div className="tw-relative">
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={data} dataKey="count" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="#ffffff" strokeWidth={2} isAnimationActive={false}>
            {data.map((d) => (
              <Cell key={d.key} fill={d.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(v, name) => [v, name]}
            contentStyle={{ borderRadius: 10, border: "1px solid #e6e6e0", fontFamily: "inherit", fontSize: 13 }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="tw-pointer-events-none tw-absolute tw-inset-0 tw-flex tw-flex-col tw-items-center tw-justify-center">
        <span className="tw-font-serif tw-text-4xl tw-font-medium tw-text-ink">{total}</span>
        <span className="tw-text-xs tw-text-ink-faint">this month</span>
      </div>
    </div>
  );
}

export default PieChartUi;
