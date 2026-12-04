"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarCheck, CheckCircle2, Info } from "lucide-react";

import { frequencyCourses, type FrequencyCourse } from "@/lib/data/frequency";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "ups-academicos-frequencia";

type Status = "green" | "amber" | "red";

type Metrics = {
  ratio: number;
  limit: number;
  presence: number;
  status: Status;
  remaining: number;
};

const STATUS_LABEL: Record<Status, string> = {
  green: "Regular",
  amber: "Atenção",
  red: "Limite atingido",
};

function statusMessage(status: Status) {
  if (status === "amber") return "Atenção: estás perto do limite";
  if (status === "red") return "Atingiste o limite de faltas. Não podes faltar mais.";
  return "Dentro do limite de faltas.";
}

function metrics(course: FrequencyCourse): Metrics {
  const total = Number(course.total) || 0;
  const absences = Number(course.absences) || 0;
  const ratio = total > 0 ? (absences / total) * 100 : 0;
  const limit = Math.floor(total * 0.25);
  const presence = Math.max(0, 100 - ratio);
  let status: Status = "green";
  if (ratio >= 25) status = "red";
  else if (ratio >= 15) status = "amber";
  return { ratio, limit, presence, status, remaining: Math.max(0, limit - absences) };
}

function loadCourses(): FrequencyCourse[] {
  const base = frequencyCourses.map((c) => ({ ...c }));
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved = raw ? (JSON.parse(raw) as Array<{ code: string; absences: number }>) : null;
    if (Array.isArray(saved)) {
      base.forEach((course) => {
        const match = saved.find((item) => item.code === course.code);
        if (match && Number.isFinite(Number(match.absences))) {
          course.absences = Math.max(0, Number(match.absences));
        }
      });
    }
  } catch {
    // ignore
  }
  return base;
}

function saveCourses(list: FrequencyCourse[]) {
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(list.map((course) => ({ code: course.code, absences: course.absences }))),
  );
}

export function FrequencyView() {
  const [courses, setCourses] = useState<FrequencyCourse[]>(frequencyCourses.map((c) => ({ ...c })));

  useEffect(() => {
    queueMicrotask(() => setCourses(loadCourses()));
  }, []);

  const summary = useMemo(() => {
    const totalAbsences = courses.reduce((sum, c) => sum + c.absences, 0);
    const redCount = courses.filter((c) => metrics(c).status === "red").length;
    const amberCount = courses.filter((c) => metrics(c).status === "amber").length;
    return { totalAbsences, redCount, amberCount, total: courses.length };
  }, [courses]);

  function simulate(code: string) {
    setCourses((prev) => {
      const next = prev.map((c) => (c.code === code ? { ...c, absences: c.absences + 1 } : c));
      saveCourses(next);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-border bg-card p-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryItem label="Unidades curriculares" value={summary.total} />
          <SummaryItem label="Faltas registadas" value={summary.totalAbsences} />
          <SummaryItem label="Em atenção" value={summary.amberCount} />
          <SummaryItem label="Limite atingido" value={summary.redCount} />
        </div>
        <div className="mt-4 flex flex-wrap gap-4 border-t border-border pt-4 text-xs text-muted-foreground">
          <LegendDot color="bg-emerald-500" label="Menos de 15% de faltas" />
          <LegendDot color="bg-amber-400" label="15% a 24%" />
          <LegendDot color="bg-ember-500" label="25% ou mais" />
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        {courses.map((course) => {
          const m = metrics(course);
          const barWidth = Math.min(100, m.ratio);
          return (
            <article
              key={course.code}
              className={cn(
                "rounded-3xl border bg-card p-5",
                m.status === "green" && "border-border",
                m.status === "amber" && "border-amber-200 dark:border-amber-800/60",
                m.status === "red" && "border-ember-200 dark:border-ember-800/60",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    {course.code}
                  </p>
                  <h2 className="font-display mt-1 text-xl font-semibold tracking-tight">{course.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{course.teacher}</p>
                </div>
                <StatusChip status={m.status} />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <Stat label="Presença" value={`${m.presence.toFixed(1).replace(".", ",")}%`} />
                <Stat label="Faltas" value={String(course.absences)} />
                <Stat label="Limite" value={String(m.limit)} />
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-[0.7rem] text-muted-foreground">
                  <span>0 faltas</span>
                  <span>25% = limite</span>
                </div>
                <div
                  className="relative h-3 rounded-full bg-muted"
                  role="progressbar"
                  aria-label={`Faltas em ${course.name}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(m.ratio)}
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      m.status === "green" && "bg-emerald-500",
                      m.status === "amber" && "bg-amber-400",
                      m.status === "red" && "bg-ember-500",
                    )}
                    style={{ width: `${barWidth}%` }}
                  />
                  <span className="absolute left-[75%] top-1/2 h-5 w-px -translate-y-1/2 bg-foreground/30" aria-hidden="true">
                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[0.6rem] text-muted-foreground">25%</span>
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{course.absences} faltas de {m.limit} permitidas</span>
                <span>Presença: {m.presence.toFixed(1).replace(".", ",")}%</span>
              </div>

              <p
                className={cn(
                  "mt-4 flex items-center gap-2 rounded-2xl px-3 py-2 text-sm",
                  m.status === "green" && "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
                  m.status === "amber" && "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200",
                  m.status === "red" && "bg-ember-50 text-ember-700 dark:bg-ember-950/40 dark:text-ember-200",
                )}
              >
                {m.status === "green" ? <CheckCircle2 className="size-4 shrink-0" /> : <AlertTriangle className="size-4 shrink-0" />}
                {statusMessage(m.status)}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>Aulas previstas: <strong className="text-foreground">{course.total}</strong></span>
                <span>Aulas lecionadas: <strong className="text-foreground">{course.taught}</strong></span>
                <span>Faltas dadas: <strong className="text-foreground">{course.absences}</strong></span>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => simulate(course.code)}
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <CalendarCheck className="size-4" />
                  Simular falta
                </button>
                <span className="text-xs text-muted-foreground">Demonstração</span>
              </div>
            </article>
          );
        })}
      </div>

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" />
        O limite de faltas corresponde a 25% das aulas previstas, arredondado para baixo. Os dados são fictícios e podem ser alterados com o botão “Simular falta”.
      </p>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-muted/40 p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="font-display mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-3">
      <p className="text-[0.7rem] text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

function StatusChip({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        status === "green" && "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
        status === "amber" && "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200",
        status === "red" && "bg-ember-50 text-ember-700 dark:bg-ember-950/50 dark:text-ember-200",
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <i className={cn("size-2 rounded-full", color)} />
      {label}
    </span>
  );
}

export function getFrequencySummary() {
  const courses = loadCourses();
  const redCount = courses.filter((c) => metrics(c).status === "red").length;
  const amberCount = courses.filter((c) => metrics(c).status === "amber").length;
  return { total: courses.length, redCount, amberCount, greenCount: courses.length - redCount - amberCount };
}
