"use client";

import { useState, useEffect } from "react";
import Shell from "@/components/Shell";
import EditableText from "@/components/EditableText";

interface MetricDef {
  id: string;
  label: string;
  subtext: string;
  dark: boolean;
  defaultValue: string;
}

const metricDefs: MetricDef[] = [
  { id: "clients", label: "Clients", subtext: "total active", dark: true, defaultValue: "0" },
  { id: "revenue", label: "Revenue", subtext: "this month", dark: false, defaultValue: "$0" },
  { id: "adspend", label: "Ad Spend", subtext: "this month", dark: false, defaultValue: "$0" },
  { id: "churn", label: "Churn", subtext: "monthly", dark: true, defaultValue: "0%" },
];

interface CostItem { label: string; amount: number; }

const defaultCosts: CostItem[] = [
  { label: "Videographer", amount: 300 },
  { label: "Editing fees", amount: 200 },
];

const VALUES_KEY = "cf-dashboard-values";
const COSTS_KEY = "cf-dashboard-costs";

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : fallback; } catch { return fallback; }
}

export default function Dashboard() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [costs, setCosts] = useState<CostItem[]>(defaultCosts);
  const [newLabel, setNewLabel] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setValues(load(VALUES_KEY, {}));
    setCosts(load(COSTS_KEY, defaultCosts));
    setMounted(true);
  }, []);

  const updateValue = (id: string, val: string) => {
    const updated = { ...values, [id]: val };
    setValues(updated);
    localStorage.setItem(VALUES_KEY, JSON.stringify(updated));
  };

  const updateCost = (i: number, field: "label" | "amount", val: string) => {
    const updated = costs.map((c, idx) =>
      idx === i ? { ...c, [field]: field === "amount" ? (parseFloat(val) || 0) : val } : c
    );
    setCosts(updated);
    localStorage.setItem(COSTS_KEY, JSON.stringify(updated));
  };

  const addCost = () => {
    if (!newLabel.trim()) return;
    const updated = [...costs, { label: newLabel.trim(), amount: parseFloat(newAmount) || 0 }];
    setCosts(updated);
    localStorage.setItem(COSTS_KEY, JSON.stringify(updated));
    setNewLabel("");
    setNewAmount("");
  };

  const removeCost = (i: number) => {
    const updated = costs.filter((_, idx) => idx !== i);
    setCosts(updated);
    localStorage.setItem(COSTS_KEY, JSON.stringify(updated));
  };

  const totalCosts = costs.reduce((a, c) => a + c.amount, 0);

  if (!mounted) return null;

  return (
    <Shell>
      <header className="mb-16">
        <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-3">
          Internal Panel
        </p>
        <h1 className="font-serif text-[48px] md:text-[64px] font-light text-ink tracking-tighter leading-[1.05]">
          Chair<span className="italic text-gold-deep">Filler</span>
        </h1>
        <p className="text-[15px] font-sans text-ink-muted mt-4 max-w-lg leading-relaxed">
          Click any number to edit it. Everything saves automatically.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
        {metricDefs.map((m) => (
          <div
            key={m.id}
            className={`rounded-card p-8 flex flex-col justify-between min-h-[200px] ${
              m.dark ? "bg-espresso" : "bg-white border border-ink/[0.08]"
            }`}
          >
            <p className={`text-[12px] font-sans font-bold tracking-eyebrow uppercase ${m.dark ? "text-gold-light" : "text-gold-deep"}`}>
              {m.label}
            </p>
            <div className="mt-auto">
              <p className={`font-serif italic text-[64px] leading-none tracking-tight animate-count-up ${m.dark ? "text-gold-light" : "text-ink"}`}>
                <EditableText value={values[m.id] || m.defaultValue} onSave={(v) => updateValue(m.id, v)} />
              </p>
              <p className={`text-[13px] font-sans mt-3 ${m.dark ? "text-on-dark-mute" : "text-ink-muted"}`}>
                {m.subtext}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="bg-white border border-ink/[0.08] rounded-card p-8">
          <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-8">
            Monthly Fixed Costs
          </p>

          {costs.map((item, i) => (
            <div key={i} className="flex items-center justify-between py-4 border-b border-ink/[0.06] group">
              <div className="flex items-center gap-2 flex-1">
                <span className="text-[15px] font-sans text-ink-muted">
                  <EditableText value={item.label} onSave={(v) => updateCost(i, "label", v)} />
                </span>
                <button
                  onClick={() => removeCost(i)}
                  className="text-[14px] text-danger/0 group-hover:text-danger/60 hover:!text-danger transition-colors"
                >
                  &times;
                </button>
              </div>
              <span className="font-serif italic text-[28px] tracking-tight text-ink-muted">
                $<EditableText value={String(item.amount)} onSave={(v) => updateCost(i, "amount", v)} />
              </span>
            </div>
          ))}

          <div className="flex items-baseline justify-between pt-6 mt-2 border-t border-ink/[0.12]">
            <span className="text-[15px] font-sans font-semibold text-ink">Total</span>
            <span className="font-serif italic text-[32px] tracking-tight text-ink">
              ${totalCosts.toLocaleString()}
            </span>
          </div>

          <div className="mt-6 pt-6 border-t border-ink/[0.06]">
            <p className="text-[11px] font-sans font-bold tracking-eyebrow uppercase text-ink-soft mb-3">
              Add Cost
            </p>
            <div className="flex gap-3">
              <input
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Name"
                className="flex-1 bg-cream-deep border-0 border-b border-ink/[0.12] focus:border-ink px-3 py-2 text-[14px] font-sans outline-none transition-colors caret-gold"
              />
              <input
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                placeholder="$0"
                type="number"
                className="w-24 bg-cream-deep border-0 border-b border-ink/[0.12] focus:border-ink px-3 py-2 text-[14px] font-sans outline-none transition-colors caret-gold"
              />
              <button
                onClick={addCost}
                className="bg-espresso text-gold-light px-4 py-2 rounded text-[13px] font-sans font-semibold hover:bg-espresso-2 transition-colors"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="bg-espresso rounded-hero p-10 flex flex-col justify-between">
          <div>
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-light mb-2">
              Status
            </p>
            <p className="font-serif text-[32px] font-light text-on-dark tracking-tight leading-tight">
              Pre-<span className="italic text-gold">launch</span>
            </p>
          </div>

          <div className="space-y-4 mt-10">
            <div className="flex justify-between">
              <span className="text-[13px] text-on-dark-mute font-sans">Fixed costs</span>
              <span className="font-serif italic text-[24px] text-gold-light">${totalCosts.toLocaleString()}/mo</span>
            </div>
            <div className="border-t border-white/[0.08] pt-4 flex justify-between">
              <span className="text-[13px] text-on-dark-mute font-sans">Revenue needed</span>
              <span className="font-serif italic text-[24px] text-gold-light">${totalCosts.toLocaleString()}/mo</span>
            </div>
            <div className="border-t border-white/[0.08] pt-4 flex justify-between">
              <span className="text-[13px] text-on-dark-mute font-sans">Break even</span>
              <span className="font-serif italic text-[24px] text-danger">Pending</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="pt-10 border-t border-ink/[0.06]">
        <p className="text-[12px] font-sans text-ink-soft">
          ChairFiller Internal Panel &middot; Editable data &middot; Saves automatically
        </p>
      </footer>
    </Shell>
  );
}
