"use client";

import { useState } from "react";
import Shell from "@/components/Shell";

export default function Calculadora() {
  const [price, setPrice] = useState(40);
  const [clients, setClients] = useState(0);
  const [goalClients, setGoalClients] = useState(50);
  const [adSpend, setAdSpend] = useState(500);
  const [newClientsFromAds, setNewClientsFromAds] = useState(5);

  const monthlyRevenue = price * clients;
  const annualRevenue = monthlyRevenue * 12;
  const goalRevenue = price * goalClients;
  const cac = newClientsFromAds > 0 ? Math.round(adSpend / newClientsFromAds) : 0;
  const roiRatio = adSpend > 0 ? ((newClientsFromAds * price) / adSpend).toFixed(1) : "—";
  const clientsToGoal = Math.max(goalClients - clients, 0);
  const monthsToGoal = newClientsFromAds > 0 ? Math.ceil(clientsToGoal / newClientsFromAds) : "—";
  const profit = monthlyRevenue - adSpend;

  return (
    <Shell>
      <header className="mb-12">
        <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-3">
          Tools
        </p>
        <h1 className="font-serif text-[48px] md:text-[56px] font-light text-ink tracking-tighter leading-[1.05]">
          Calcu<span className="italic text-gold-deep">lator</span>
        </h1>
        <p className="text-[15px] font-sans text-ink-muted mt-4 max-w-lg leading-relaxed">
          Project your revenue based on subscription price, clients, and ad spend.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,1fr] gap-8 mb-12">
        <div className="space-y-6">
          <div className="bg-white border border-ink/[0.08] rounded-card p-8">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-6">
              Subscription
            </p>
            <InputField label="Monthly price per client" value={price} onChange={setPrice} prefix="$" />
            <InputField label="Current clients" value={clients} onChange={setClients} />
            <InputField label="Client goal" value={goalClients} onChange={setGoalClients} />
          </div>

          <div className="bg-white border border-ink/[0.08] rounded-card p-8">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-6">
              Ads
            </p>
            <InputField label="Monthly ad spend" value={adSpend} onChange={setAdSpend} prefix="$" />
            <InputField label="New clients from ads" value={newClientsFromAds} onChange={setNewClientsFromAds} suffix="/mo" />
          </div>
        </div>

        <div className="space-y-6 min-w-0">
          <div className="bg-espresso rounded-hero p-8 lg:p-10 overflow-hidden">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-light mb-8">
              Revenue
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8">
              <ResultBlock label="Monthly" value={`$${monthlyRevenue.toLocaleString()}`} detail="current" />
              <ResultBlock label="Annual" value={`$${annualRevenue.toLocaleString()}`} detail="projected" />
              <ResultBlock label="Goal revenue" value={`$${goalRevenue.toLocaleString()}/mo`} detail={`${goalClients} clients`} />
              <ResultBlock label="Profit" value={`$${profit.toLocaleString()}`} detail="after ads" positive={profit >= 0} />
            </div>
          </div>

          <div className="bg-cream-deep rounded-card p-8">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-6">
              Growth
            </p>
            <div className="space-y-4">
              <div className="flex justify-between items-baseline">
                <span className="text-[14px] font-sans text-ink-muted">CAC</span>
                <span className="font-serif italic text-[32px] text-ink">{cac > 0 ? `$${cac}` : "—"}</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-ink/[0.06] pt-4">
                <span className="text-[14px] font-sans text-ink-muted">Ad ROI</span>
                <span className="font-serif italic text-[32px] text-ink">{roiRatio}x</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-ink/[0.06] pt-4">
                <span className="text-[14px] font-sans text-ink-muted">Clients to goal</span>
                <span className="font-serif italic text-[32px] text-ink">{clientsToGoal}</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-ink/[0.12] pt-4">
                <span className="text-[14px] font-sans font-semibold text-ink">Months to goal</span>
                <span className="font-serif italic text-[32px] text-gold-deep">{monthsToGoal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}

function InputField({ label, value, onChange, prefix, suffix }: { label: string; value: number; onChange: (v: number) => void; prefix?: string; suffix?: string }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-ink/[0.06] last:border-0">
      <label className="text-[14px] font-sans text-ink-muted">{label}</label>
      <div className="flex items-center gap-1">
        {prefix && <span className="text-[14px] text-ink-soft">{prefix}</span>}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          className="w-20 text-right bg-cream-deep rounded px-2 py-1.5 text-[16px] font-serif italic text-ink outline-none border border-transparent focus:border-gold/50 caret-gold"
        />
        {suffix && <span className="text-[14px] text-ink-soft">{suffix}</span>}
      </div>
    </div>
  );
}

function ResultBlock({ label, value, detail, positive }: { label: string; value: string; detail: string; positive?: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-sans font-bold tracking-eyebrow uppercase text-gold/70 mb-2">{label}</p>
      <p className="font-serif italic text-[28px] lg:text-[34px] leading-none text-gold-light truncate">{value}</p>
      <p className={`text-[12px] font-sans mt-2 ${positive === true ? "text-success" : positive === false ? "text-danger" : "text-on-dark-mute"}`}>{detail}</p>
    </div>
  );
}
