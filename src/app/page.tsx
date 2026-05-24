"use client";

import { useState, useEffect } from "react";
import Shell from "@/components/Shell";
import EditableText from "@/components/EditableText";

interface WhopData {
  company: { id: string; name: string } | null;
  products: { id: string; name: string }[];
  memberships: { total: number; active: number };
  payments: { total: number; revenue: number };
}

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
  const [whop, setWhop] = useState<WhopData | null>(null);

  useEffect(() => {
    setValues(load(VALUES_KEY, {}));
    setCosts(load(COSTS_KEY, defaultCosts));
    setMounted(true);
    fetch("/api/whop")
      .then((r) => r.json())
      .then((d) => { if (!d.error) setWhop(d); })
      .catch(() => {});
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
        <div className="rounded-card p-8 flex flex-col justify-between min-h-[200px] bg-espresso">
          <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-light">Salons</p>
          <div className="mt-auto">
            <p className="font-serif italic text-[64px] leading-none tracking-tight text-gold-light">
              {whop ? whop.memberships.active : (values.clients || "0")}
            </p>
            <p className="text-[13px] font-sans mt-3 text-on-dark-mute">
              {whop ? "from Whop" : "active clients"}
            </p>
          </div>
        </div>

        <div className="rounded-card p-8 flex flex-col justify-between min-h-[200px] bg-white border border-ink/[0.08]">
          <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep">Revenue</p>
          <div className="mt-auto">
            <p className="font-serif italic text-[64px] leading-none tracking-tight text-ink">
              {whop ? `$${(whop.payments.revenue / 100).toLocaleString()}` : (values.revenue || "$0")}
            </p>
            <p className="text-[13px] font-sans mt-3 text-ink-muted">
              {whop ? "total collected" : "monthly recurring"}
            </p>
          </div>
        </div>

        <div className="rounded-card p-8 flex flex-col justify-between min-h-[200px] bg-white border border-ink/[0.08]">
          <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep">Ad Spend</p>
          <div className="mt-auto">
            <p className="font-serif italic text-[64px] leading-none tracking-tight text-ink">
              <EditableText value={values.adspend || "$0"} onSave={(v) => updateValue("adspend", v)} />
            </p>
            <p className="text-[13px] font-sans mt-3 text-ink-muted">this month</p>
          </div>
        </div>

        <div className="rounded-card p-8 flex flex-col justify-between min-h-[200px] bg-espresso">
          <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-light">Churn</p>
          <div className="mt-auto">
            <p className="font-serif italic text-[64px] leading-none tracking-tight text-gold-light">
              <EditableText value={values.churn || "0%"} onSave={(v) => updateValue("churn", v)} />
            </p>
            <p className="text-[13px] font-sans mt-3 text-on-dark-mute">monthly</p>
          </div>
        </div>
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
          <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-light mb-8">
            Whop
          </p>
          <div className="space-y-4">
            {whop ? (
              <>
                <div className="flex justify-between">
                  <span className="text-[13px] text-on-dark-mute font-sans">Company</span>
                  <span className="text-[14px] font-sans text-gold-light font-medium">{whop.company?.name || "—"}</span>
                </div>
                <div className="border-t border-white/[0.08] pt-4 flex justify-between">
                  <span className="text-[13px] text-on-dark-mute font-sans">Products</span>
                  <span className="font-serif italic text-[24px] text-gold-light">{whop.products.length}</span>
                </div>
                <div className="border-t border-white/[0.08] pt-4 flex justify-between">
                  <span className="text-[13px] text-on-dark-mute font-sans">Members</span>
                  <span className="font-serif italic text-[24px] text-gold-light">{whop.memberships.total}</span>
                </div>
                <div className="border-t border-white/[0.08] pt-4 flex justify-between">
                  <span className="text-[13px] text-on-dark-mute font-sans">Payments</span>
                  <span className="font-serif italic text-[24px] text-gold-light">{whop.payments.total}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-[13px] text-on-dark-mute font-sans">Fixed costs</span>
                  <span className="font-serif italic text-[24px] text-gold-light">${totalCosts.toLocaleString()}/mo</span>
                </div>
                <div className="border-t border-white/[0.08] pt-4 flex justify-between">
                  <span className="text-[13px] text-on-dark-mute font-sans">Revenue needed</span>
                  <span className="font-serif italic text-[24px] text-gold-light">${totalCosts.toLocaleString()}/mo</span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <footer className="pt-10 border-t border-ink/[0.06]">
        <p className="text-[12px] font-sans text-ink-soft">
          ChairFiller Internal Panel &middot; {whop ? "Connected to Whop" : "Offline mode"} &middot; Saves automatically
        </p>
      </footer>
    </Shell>
  );
}
