"use client";

import { useEffect, useMemo, useState } from "react";
import { Upload, Bot, Command } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { parseWorkbook } from "@/lib/data";
import { parseUserIntent } from "@/lib/nlu";
import {
  skill_control_routes,
  skill_drilldown_route,
  skill_last_kpi,
  skill_top_directions,
  skill_top_routes,
  skill_week_trend
} from "@/lib/skills";
import { AgentResponse, ParsedWorkbook } from "@/lib/types";
import { ArtifactView } from "@/components/agent/artifacts";

type Msg = { role: "user" | "agent"; text: string; response?: AgentResponse };

const quickChips = [
  "Покажи последние KPI",
  "ТОП маршрутов на контроль за 3 недели",
  "Где просадка по направлениям?",
  "Разбор маршрута C01970"
];

const commands = ["KPI last week", "Top control routes last 3 weeks", "Drilldown route C01970"];

export function AgentShell({ preset }: { preset?: string }) {
  const [status, setStatus] = useState("idle");
  const [data, setData] = useState<ParsedWorkbook | null>(null);
  const [input, setInput] = useState("");
  const [rc, setRc] = useState("");
  const [weeks, setWeeks] = useState<string[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const lastWeek = useMemo(() => weeks[weeks.length - 1] ?? "", [weeks]);

  const upload = async (file: File) => {
    setStatus("parsing file");
    const parsed = parseWorkbook(await file.arrayBuffer(), file.name);
    setData(parsed);
    setRc(parsed.rcs[0] ?? "");
    setWeeks(parsed.weeks.slice(-4));
    setStatus("ready");
  };

  const runAgent = (text: string) => {
    if (!data) return;
    setStatus("computing");
    const intent = parseUserIntent(text);
    let response: AgentResponse;

    switch (intent.skillName) {
      case "skill_last_kpi":
        response = skill_last_kpi(data, rc, lastWeek);
        break;
      case "skill_control_routes":
        response = skill_control_routes(data, rc, Number(intent.args.lastNWeeks ?? 3), Number(intent.args.topN ?? 10));
        break;
      case "skill_top_routes":
        response = skill_top_routes(data, rc, weeks, Number(intent.args.topN ?? 10));
        break;
      case "skill_top_directions":
        response = skill_top_directions(data, rc, weeks, Number(intent.args.topN ?? 10));
        break;
      case "skill_week_trend":
        response = skill_week_trend(data, rc, weeks);
        break;
      case "skill_drilldown_route":
        response = skill_drilldown_route(data, String(intent.args.route ?? ""), weeks);
        break;
      default:
        response = {
          text: "Нужна конкретика: KPI, контроль рейсов или разбор маршрута?",
          followUps: ["Показать последние KPI", "ТОП маршрутов за 3 недели", "Разбор маршрута C01970"],
          artifacts: []
        };
    }

    setMessages((prev) => [...prev, { role: "user", text }, { role: "agent", text: response.text, response }]);
    setStatus("ready");
    setPaletteOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3">
        <div className="flex items-center gap-2 text-sm"><Bot size={16} /> Agent Logistic • {status}</div>
        <div className="flex gap-2 text-xs">
          {["/dashboard", "/routes", "/directions", "/control", "/about"].map((href) => (
            <a key={href} href={href} className="rounded-xl bg-muted px-3 py-1">
              {href.replace("/", "") || "chat"}
            </a>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card className="min-h-[70vh] space-y-4">
          {!data ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-slate-300">
              <Upload />
              <div>Загрузите Excel (листы DB и Данные), чтобы агент начал расчёты.</div>
              <input type="file" accept=".xlsx,.xls" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {(preset ? [preset] : []).concat(quickChips).map((chip) => (
                  <Button key={chip} variant="outline" className="mr-2" onClick={() => runAgent(chip)}>
                    {chip}
                  </Button>
                ))}
              </div>
              <div className="space-y-3">
                {messages.map((m, idx) => (
                  <div key={idx} className="grid gap-2 lg:grid-cols-[1fr_340px]">
                    <Card className={m.role === "user" ? "bg-muted" : ""}>{m.text}</Card>
                    <div className="space-y-2">
                      {m.response?.artifacts.map((artifact, aIdx) => <ArtifactView key={aIdx} artifact={artifact} />)}
                      {m.response && (
                        <Card className="flex flex-wrap gap-2">
                          {m.response.followUps.map((f) => (
                            <Button key={f} variant="ghost" onClick={() => runAgent(f)}>
                              {f}
                            </Button>
                          ))}
                        </Card>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  className="w-full rounded-2xl border border-border bg-muted px-3 py-2"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Спросить агента..."
                />
                <Button onClick={() => input && runAgent(input)}>Отправить</Button>
                <Button variant="outline" title="Ctrl+K" onClick={() => setPaletteOpen(true)}>
                  <Command size={16} />
                </Button>
              </div>
            </>
          )}
        </Card>

        <Card className="space-y-3">
          <h3 className="font-semibold">Панель контекста</h3>
          <div className="text-xs text-slate-300">Файл: {data?.fileName ?? "—"}</div>
          <div className="text-xs text-slate-300">РЦ:</div>
          <select value={rc} onChange={(e) => setRc(e.target.value)} className="w-full rounded-xl bg-muted p-2">
            {data?.rcs.map((item) => <option key={item}>{item}</option>)}
          </select>
          <div className="text-xs text-slate-300">Недели: {weeks.join(", ") || "—"}</div>
          <div className="grid gap-2">
            {commands.map((command) => (
              <Button key={command} variant="outline" onClick={() => runAgent(command)}>
                {command}
              </Button>
            ))}
          </div>
        </Card>
      </div>

      {paletteOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 p-6" onClick={() => setPaletteOpen(false)}>
          <Card className="mx-auto max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 text-sm text-slate-300">Command palette</div>
            <div className="grid gap-2">
              {commands.map((command) => (
                <Button key={command} variant="ghost" className="justify-start" onClick={() => runAgent(command)}>
                  {command}
                </Button>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
