"use client";

import { Card } from "@/components/ui/card";
import { AgentArtifact } from "@/lib/types";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ArtifactView({ artifact }: { artifact: AgentArtifact }) {
  if (artifact.type === "kpi") {
    return (
      <Card className="grid grid-cols-2 gap-2">
        {Object.entries(artifact.data).map(([key, value]) => (
          <div key={key} className="rounded-xl bg-muted p-2">
            <div className="text-xs text-slate-300">{key}</div>
            <div className="font-semibold">{value}</div>
          </div>
        ))}
      </Card>
    );
  }

  if (artifact.type === "table") {
    return (
      <Card>
        <div className="mb-2 text-sm font-semibold">{artifact.title}</div>
        <div className="overflow-auto">
          <table className="w-full text-xs">
            <thead>
              <tr>
                {artifact.columns.map((col) => (
                  <th key={col} className="px-2 py-1 text-left text-slate-300">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {artifact.rows.map((row, idx) => (
                <tr key={idx} className="border-t border-border">
                  {artifact.columns.map((col) => (
                    <td key={col} className="px-2 py-1">
                      {row[col] as string}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-3 text-sm font-semibold">{artifact.title}</div>
      <div className="h-52 w-full">
        <ResponsiveContainer>
          <LineChart data={artifact.points}>
            <XAxis dataKey="week" stroke="#8fa4d8" />
            <YAxis stroke="#8fa4d8" />
            <Tooltip />
            <Line type="monotone" dataKey="slShipment" stroke="#7c6cff" strokeWidth={2} />
            <Line type="monotone" dataKey="slAcceptance" stroke="#0ea5e9" strokeWidth={2} />
            <Line type="monotone" dataKey="returns" stroke="#f97316" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
