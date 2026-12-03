import React from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { SERIES } from "./chartColors";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Monthly counts for each entity. Uses recharts (bizcharts rendered a blank canvas under React 18). */
const MainChartui = ({ details }) => {
  const data = MONTHS.map((month, m) => {
    const row = { month };
    SERIES.forEach((s) => {
      row[s.key] = (details?.[s.key] || []).filter((item) => new Date(item.createdAt).getMonth() === m).length;
    });
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} stroke="#eeeee9" strokeDasharray="3 3" />
        <XAxis dataKey="month" tickLine={false} axisLine={{ stroke: "#e6e6e0" }} tick={{ fill: "#8b8e86", fontSize: 12 }} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#8b8e86", fontSize: 12 }} />
        <Tooltip
          cursor={{ stroke: "#cfcfc7" }}
          contentStyle={{ borderRadius: 10, border: "1px solid #e6e6e0", fontFamily: "inherit", fontSize: 13 }}
          labelStyle={{ color: "#0e0f0c", fontWeight: 600 }}
        />
        <Legend verticalAlign="top" align="left" height={32} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 13 }} formatter={(v) => <span style={{ color: "#55584f" }}>{v}</span>} />
        {SERIES.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.label}
            stroke={s.color}
            strokeWidth={2}
            dot={{ r: 3, strokeWidth: 0, fill: s.color }}
            activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
};

export default MainChartui;
