"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PieChart } from "lucide-react";

import { frequencyCourses, type FrequencyCourse } from "@/lib/data/frequency";

const STORAGE_KEY = "ups-academicos-frequencia";

type Status = "green" | "amber" | "red";

function getStatus(course: FrequencyCourse): Status {
  const total = Number(course.total) || 0;
  const absences = Number(course.absences) || 0;
  const ratio = total > 0 ? (absences / total) * 100 : 0;
  if (ratio >= 25) return "red";
  if (ratio >= 15) return "amber";
  return "green";
}

function loadCourses(): FrequencyCourse[] {
  const base = frequencyCourses.map((c) => ({ ...c }));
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

export function FrequencySummaryCard() {
  const [counts, setCounts] = useState({ green: 0, amber: 0, red: 0 });

  useEffect(() => {
    const courses = loadCourses();
    const red = courses.filter((c) => getStatus(c) === "red").length;
    const amber = courses.filter((c) => getStatus(c) === "amber").length;
    queueMicrotask(() => setCounts({ green: courses.length - red - amber, amber, red }));
  }, []);

  return (
    <section className="rounded-3xl border border-border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">Resumo de frequência</h2>
          <p className="mt-1 text-xs text-muted-foreground">Situação atual</p>
        </div>
        <PieChart className="size-5 text-muted-foreground" />
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <span className="size-2 rounded-full bg-emerald-500" />
            Dentro do limite
          </span>
          <strong>{counts.green}</strong>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <span className="size-2 rounded-full bg-amber-400" />
            Perto do limite
          </span>
          <strong>{counts.amber}</strong>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <span className="size-2 rounded-full bg-ember-500" />
            Limite atingido
          </span>
          <strong>{counts.red}</strong>
        </div>
      </div>

      <Link
        href="/portal/frequencia"
        className="mt-5 inline-flex w-full items-center justify-center rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-muted"
      >
        Consultar frequência
      </Link>
    </section>
  );
}
