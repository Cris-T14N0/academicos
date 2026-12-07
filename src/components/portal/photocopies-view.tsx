"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Info, Printer, X } from "lucide-react";
import { toast } from "sonner";

import { photocopies } from "@/lib/data/photocopies";

const STORAGE_KEY = "ups-academicos-copies";

function getCopies() {
  if (typeof window === "undefined") return photocopies.initialBalance;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null || raw === "") return photocopies.initialBalance;
  const saved = Number(raw);
  return Number.isFinite(saved) && saved >= 0 ? saved : photocopies.initialBalance;
}

function setCopiesValue(value: number) {
  window.localStorage.setItem(STORAGE_KEY, String(value));
}

function makeReference() {
  let digits = "";
  for (let i = 0; i < 9; i += 1) digits += Math.floor(Math.random() * 10);
  return digits.replace(/(\d{3})(?=\d)/g, "$1 ");
}

function formatEuro(value: number) {
  return value.toLocaleString("pt-PT", { style: "currency", currency: "EUR" });
}

type Pending = { value: number; credits: number; reference: string } | null;

export function PhotocopiesView() {
  const [copies, setCopies] = useState(photocopies.initialBalance);
  const [value, setValue] = useState("5");
  const [pending, setPending] = useState<Pending>(null);

  useEffect(() => {
    queueMicrotask(() => setCopies(getCopies()));
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(value);
    const option = photocopies.options.find((o) => o.value === amount);
    if (!option) return;
    setPending({ value: amount, credits: option.credits, reference: makeReference() });
  }

  function confirm() {
    if (!pending) return;
    const next = copies + pending.credits;
    setCopies(next);
    setCopiesValue(next);
    setPending(null);
    toast.success("Saldo de cópias atualizado.");
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold">Tabela de preços</h2>
                <p className="mt-1 text-sm text-muted-foreground">Valores por cópia e impacto no saldo</p>
              </div>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="responsive-table w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="pb-2 pr-3">Tipo de cópia</th>
                    <th className="pb-2 pr-3">Preço</th>
                    <th className="pb-2">Saldo de cópias</th>
                  </tr>
                </thead>
                <tbody>
                  {photocopies.prices.map((item) => (
                    <tr key={`${item.format}-${item.colour}`} className="border-b border-border last:border-0">
                      <td className="py-3 pr-3" data-label="Tipo de cópia">
                        <span className="font-semibold">{item.format}</span>
                        <span className="text-muted-foreground"> · {item.colour}</span>
                      </td>
                      <td className="py-3 pr-3 font-semibold" data-label="Preço">{item.price}</td>
                      <td className="py-3 text-muted-foreground" data-label="Saldo de cópias">{item.impact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              O valor será lançado na tua conta corrente, devendo ser liquidado nos 10 dias seguintes.
            </p>
          </section>

          <div className="flex gap-3 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-100">
            <Info className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Nota importante</p>
              <p className="mt-1 text-sm/relaxed opacity-90">Cada cópia a cores diminui em 5 cópias o teu saldo.</p>
            </div>
          </div>

          <section className="rounded-3xl border border-border bg-card p-5">
            <details>
              <summary className="cursor-pointer font-display text-base font-semibold">
                Informação adicional sobre o Sistema de Impressão
              </summary>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <p>
                  O saldo de cópias é pessoal e pode ser carregado através da conta corrente. As cópias a preto e
                  branco em formato A4 consomem uma unidade do saldo por cada cópia; as cópias a cores consomem cinco
                  unidades, independentemente do formato.
                </p>
                <p>
                  Se o saldo for insuficiente, o sistema pode recusar a impressão. Nesse caso, carrega mais cópias ou
                  contacta o Helpdesk. As referências Multibanco geradas nesta demonstração são fictícias e não podem
                  ser utilizadas para pagamento real.
                </p>
                <p>
                  Para carregamentos iguais ou superiores a 5 €, podes gerar uma referência Multibanco. Podes selecionar
                  múltiplos movimentos para uma referência única, por exemplo juntar o valor das fotocópias com uma
                  prestação de propinas ou outro emolumento.
                </p>
              </div>
            </details>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-border bg-card p-6 text-center">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-200">
              <Printer className="size-7" />
            </div>
            <p className="mt-4 text-sm font-medium text-muted-foreground">Saldo de cópias</p>
            <p className="font-display mt-2 text-5xl font-semibold tracking-tight" id="copy-balance">{copies}</p>
            <p className="mt-4 text-xs text-muted-foreground">
              Número de estudante: <strong className="text-foreground">{photocopies.studentNumber}</strong>
              <span className="mx-2" aria-hidden="true">·</span>
              Número atual de cópias: <strong className="text-foreground">{copies}</strong>
            </p>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5">
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="copy-value" className="text-sm font-medium">Valor pretendido para cópias</label>
                <select
                  id="copy-value"
                  name="value"
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                >
                  {photocopies.options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-muted-foreground">O carregamento é adicionado ao saldo atual.</p>
              <button type="submit" className="inline-flex w-full items-center justify-center rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800">
                Continuar com o carregamento
              </button>
            </form>
          </section>

          <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Pagamento por referência</p>
              <p className="mt-1 text-sm/relaxed opacity-90">
                Podes efetuar o pagamento via referência Multibanco, tendo em atenção que só podes gerar referência em
                pagamentos iguais ou superiores a 5 €. Podes selecionar múltiplos movimentos para uma referência única,
                por exemplo juntar o valor das fotocópias com uma prestação de propinas ou outro emolumento.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {pending ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Referência de pagamento">
          <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold">Referência gerada</h2>
                <p className="mt-1 text-sm text-muted-foreground">Usa estes dados para pagamento Multibanco.</p>
              </div>
              <button type="button" onClick={() => setPending(null)} className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground hover:bg-muted" aria-label="Fechar">
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-5 space-y-3 rounded-2xl bg-muted/40 p-4 text-sm">
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Entidade</span><strong>{photocopies.entity}</strong></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Referência</span><strong className="font-mono">{pending.reference}</strong></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Montante</span><strong>{formatEuro(pending.value)}</strong></div>
              <div className="flex items-center justify-between"><span className="text-muted-foreground">Cópias A4 preto</span><strong>+{pending.credits}</strong></div>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Referência fictícia para demonstração. Não efetues qualquer pagamento real.
            </p>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setPending(null)} className="inline-flex flex-1 items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-muted">
                Cancelar
              </button>
              <button type="button" onClick={confirm} className="inline-flex flex-1 items-center justify-center rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
                Confirmar carregamento
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
