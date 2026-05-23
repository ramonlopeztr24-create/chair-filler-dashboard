"use client";

import { useState } from "react";
import Shell from "@/components/Shell";

export default function Calculadora() {
  const [avgTicket, setAvgTicket] = useState(50);
  const [visitsPerMonth, setVisitsPerMonth] = useState(2);
  const [retentionMonths, setRetentionMonths] = useState(12);
  const [adBudget, setAdBudget] = useState(500);
  const [costPerLead, setCostPerLead] = useState(10);
  const [conversionRate, setConversionRate] = useState(20);
  const [monthlyCosts, setMonthlyCosts] = useState(500);

  const ltv = avgTicket * visitsPerMonth * retentionMonths;
  const leadsFromAds = adBudget > 0 && costPerLead > 0 ? Math.floor(adBudget / costPerLead) : 0;
  const newClients = Math.floor(leadsFromAds * (conversionRate / 100));
  const cac = newClients > 0 ? Math.round(adBudget / newClients) : 0;
  const ltvCacRatio = cac > 0 ? (ltv / cac).toFixed(1) : "—";
  const monthlyRevFromNew = newClients * avgTicket * visitsPerMonth;
  const paybackMonths = cac > 0 && avgTicket * visitsPerMonth > 0
    ? (cac / (avgTicket * visitsPerMonth)).toFixed(1)
    : "—";
  const breakEvenClients = avgTicket * visitsPerMonth > 0
    ? Math.ceil(monthlyCosts / (avgTicket * visitsPerMonth))
    : 0;
  const monthsToBreakEven = newClients > 0
    ? Math.ceil(breakEvenClients / newClients)
    : "—";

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
          Play with the numbers to project your business. Change any value and see the result instantly.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr,1fr] gap-8 mb-12">
        <div className="space-y-6">
          <div className="bg-white border border-ink/[0.08] rounded-card p-8">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-6">
              Your Service
            </p>
            <InputField label="Average ticket" value={avgTicket} onChange={setAvgTicket} prefix="$" />
            <InputField label="Visits per month (per client)" value={visitsPerMonth} onChange={setVisitsPerMonth} />
            <InputField label="Retention months" value={retentionMonths} onChange={setRetentionMonths} suffix="months" />
            <InputField label="Monthly fixed costs" value={monthlyCosts} onChange={setMonthlyCosts} prefix="$" />
          </div>

          <div className="bg-white border border-ink/[0.08] rounded-card p-8">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-6">
              Ads / Marketing
            </p>
            <InputField label="Monthly ad budget" value={adBudget} onChange={setAdBudget} prefix="$" />
            <InputField label="Cost per lead" value={costPerLead} onChange={setCostPerLead} prefix="$" />
            <InputField label="Conversion rate" value={conversionRate} onChange={setConversionRate} suffix="%" />
          </div>
        </div>

        <div className="space-y-6 min-w-0">
          <div className="bg-espresso rounded-hero p-8 lg:p-10 overflow-hidden">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-light mb-8">
              Results
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8">
              <ResultBlock label="LTV" value={`$${ltv.toLocaleString()}`} detail="per client" />
              <ResultBlock label="CAC" value={cac > 0 ? `$${cac}` : "$0"} detail="cost per client" />
              <ResultBlock label="LTV:CAC" value={`${ltvCacRatio}:1`} detail={Number(ltvCacRatio) >= 3 ? "Excellent" : Number(ltvCacRatio) > 0 ? "Needs improvement" : "—"} positive={Number(ltvCacRatio) >= 3} />
              <ResultBlock label="Payback" value={`${paybackMonths} mo`} detail="to recover CAC" />
            </div>
          </div>

          <div className="bg-cream-deep rounded-card p-8">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-6">
              Monthly Projection
            </p>
            <div className="space-y-4">
              <div className="flex justify-between items-baseline">
                <span className="text-[14px] font-sans text-ink-muted">Leads from ads</span>
                <span className="font-serif italic text-[32px] text-ink">{leadsFromAds}</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-ink/[0.06] pt-4">
                <span className="text-[14px] font-sans text-ink-muted">New clients</span>
                <span className="font-serif italic text-[32px] text-ink">{newClients}</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-ink/[0.06] pt-4">
                <span className="text-[14px] font-sans text-ink-muted">Revenue from new</span>
                <span className="font-serif italic text-[32px] text-ink">${monthlyRevFromNew.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-baseline border-t border-ink/[0.12] pt-4">
                <span className="text-[14px] font-sans font-semibold text-ink">Net profit</span>
                <span className={`font-serif italic text-[32px] ${monthlyRevFromNew - monthlyCosts - adBudget >= 0 ? "text-success" : "text-danger"}`}>
                  ${(monthlyRevFromNew - monthlyCosts - adBudget).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-ink/[0.08] rounded-card p-8">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-6">
              Break Even
            </p>
            <div className="flex justify-between items-baseline mb-4">
              <span className="text-[14px] font-sans text-ink-muted">Clients needed</span>
              <span className="font-serif italic text-[40px] text-ink">{breakEvenClients}</span>
            </div>
            <div className="flex justify-between items-baseline border-t border-ink/[0.06] pt-4">
              <span className="text-[14px] font-sans text-ink-muted">Months to achieve</span>
              <span className="font-serif italic text-[40px] text-ink">{monthsToBreakEven}</span>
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
      <p className="font-serif italic text-[28px] lg:text-[34px] leading-none text-gold-light animate-count-up truncate">{value}</p>
      <p className={`text-[12px] font-sans mt-2 ${positive === true ? "text-success" : positive === false ? "text-danger" : "text-on-dark-mute"}`}>{detail}</p>
    </div>
  );
}
