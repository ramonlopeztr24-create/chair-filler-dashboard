"use client";

import { useState, useEffect } from "react";
import Shell from "@/components/Shell";
import EditableText from "@/components/EditableText";

interface MonthEntry {
  id: string;
  month: string;
  revenue: number;
  clients: number;
  adSpend: number;
  costs: number;
}

const STORAGE_KEY = "cf-revenue";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function generateDefaultMonths(): MonthEntry[] {
  const now = new Date();
  const result: MonthEntry[] = [];
  for (let i = 0; i < 12; i++) {
    const date = new Date(now.getFullYear(), now.getMonth() + i, 1);
    result.push({
      id: `${date.getFullYear()}-${date.getMonth()}`,
      month: `${months[date.getMonth()]} ${date.getFullYear()}`,
      revenue: 0,
      clients: 0,
      adSpend: 0,
      costs: 500,
    });
  }
  return result;
}

function load(): MonthEntry[] {
  if (typeof window === "undefined") return generateDefaultMonths();
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : generateDefaultMonths(); } catch { return generateDefaultMonths(); }
}

export default function Revenue() {
  const [entries, setEntries] = useState<MonthEntry[]>(generateDefaultMonths());
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setEntries(load()); setMounted(true); }, []);

  const save = (list: MonthEntry[]) => {
    setEntries(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const update = (id: string, field: keyof MonthEntry, val: string) => {
    save(entries.map((e) => {
      if (e.id !== id) return e;
      if (field === "month") return { ...e, month: val };
      return { ...e, [field]: parseFloat(val) || 0 };
    }));
  };

  const totalRevenue = entries.reduce((a, e) => a + e.revenue, 0);
  const totalAdSpend = entries.reduce((a, e) => a + e.adSpend, 0);
  const totalCosts = entries.reduce((a, e) => a + e.costs, 0);
  const totalProfit = totalRevenue - totalAdSpend - totalCosts;
  const totalClients = entries.reduce((a, e) => a + e.clients, 0);
  const maxRevenue = Math.max(...entries.map((e) => e.revenue), 1);

  if (!mounted) return null;

  return (
    <Shell>
      <header className="mb-12">
        <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-3">Finance</p>
        <h1 className="font-serif text-[48px] md:text-[56px] font-light text-ink tracking-tighter leading-[1.05]">
          Rev<span className="italic text-gold-deep">enue</span>
        </h1>
        <p className="text-[15px] font-sans text-ink-muted mt-4 max-w-lg leading-relaxed">
          Plan and record your revenue month by month. Fill in data as you progress.
        </p>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
        <SummaryStat label="Total revenue" value={`$${totalRevenue.toLocaleString()}`} />
        <SummaryStat label="Total ad spend" value={`$${totalAdSpend.toLocaleString()}`} />
        <SummaryStat label="Total costs" value={`$${totalCosts.toLocaleString()}`} />
        <SummaryStat label="Net profit" value={`$${totalProfit.toLocaleString()}`} positive={totalProfit >= 0} />
        <SummaryStat label="Total clients" value={String(totalClients)} />
      </section>

      <section className="bg-espresso rounded-hero p-10 mb-10">
        <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-light mb-8">Revenue by Month</p>
        <div className="flex items-end gap-2 h-[200px]">
          {entries.map((e) => {
            const height = maxRevenue > 0 ? (e.revenue / maxRevenue) * 100 : 0;
            return (
              <div key={e.id} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-[10px] font-sans text-gold-light/80">{e.revenue > 0 ? `$${(e.revenue / 1000).toFixed(1)}k` : ""}</span>
                <div className="w-full bg-gold/80 rounded-t transition-all duration-500 min-h-[2px]" style={{ height: `${Math.max(height, 1)}%` }} />
                <span className="text-[10px] font-sans text-on-dark-mute">{e.month.slice(0, 3)}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-ink/[0.08] rounded-card overflow-hidden">
        <div className="hidden md:grid grid-cols-6 gap-4 px-6 py-3 bg-cream-deep">
          {["Month", "Revenue", "Clients", "Ad Spend", "Costs", "Net"].map((h) => (
            <span key={h} className={`text-[11px] font-sans font-bold tracking-eyebrow uppercase text-ink-soft ${h !== "Month" ? "text-right" : ""}`}>{h}</span>
          ))}
        </div>
        {entries.map((e) => {
          const net = e.revenue - e.adSpend - e.costs;
          return (
            <div key={e.id} className="grid grid-cols-3 md:grid-cols-6 gap-4 px-6 py-4 border-t border-ink/[0.06] items-center">
              <span className="text-[14px] font-sans font-medium text-ink">{e.month}</span>
              <span className="font-serif italic text-[22px] text-ink text-right">$<EditableText value={String(e.revenue)} onSave={(v) => update(e.id, "revenue", v)} /></span>
              <span className="font-serif italic text-[22px] text-ink text-right"><EditableText value={String(e.clients)} onSave={(v) => update(e.id, "clients", v)} /></span>
              <span className="font-serif italic text-[22px] text-ink-muted text-right">$<EditableText value={String(e.adSpend)} onSave={(v) => update(e.id, "adSpend", v)} /></span>
              <span className="font-serif italic text-[22px] text-ink-muted text-right">$<EditableText value={String(e.costs)} onSave={(v) => update(e.id, "costs", v)} /></span>
              <span className={`font-serif italic text-[22px] text-right ${net >= 0 ? "text-success" : "text-danger"}`}>${net.toLocaleString()}</span>
            </div>
          );
        })}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4 px-6 py-4 bg-cream-deep border-t border-ink/[0.12] items-center">
          <span className="text-[14px] font-sans font-bold text-ink">TOTAL</span>
          <span className="font-serif italic text-[22px] text-ink text-right font-medium">${totalRevenue.toLocaleString()}</span>
          <span className="font-serif italic text-[22px] text-ink text-right">{totalClients}</span>
          <span className="font-serif italic text-[22px] text-ink-muted text-right">${totalAdSpend.toLocaleString()}</span>
          <span className="font-serif italic text-[22px] text-ink-muted text-right">${totalCosts.toLocaleString()}</span>
          <span className={`font-serif italic text-[22px] text-right font-medium ${totalProfit >= 0 ? "text-success" : "text-danger"}`}>${totalProfit.toLocaleString()}</span>
        </div>
      </section>
    </Shell>
  );
}

function SummaryStat({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="bg-cream-deep rounded-card p-5">
      <p className="text-[11px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-2">{label}</p>
      <p className={`font-serif italic text-[28px] leading-none ${positive === true ? "text-success" : positive === false ? "text-danger" : "text-ink"}`}>{value}</p>
    </div>
  );
}
