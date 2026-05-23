"use client";

import { useState, useEffect } from "react";
import Shell from "@/components/Shell";
import EditableText from "@/components/EditableText";
import { Plus, X } from "lucide-react";

interface AdEntry {
  id: string;
  platform: string;
  campaign: string;
  spent: number;
  leads: number;
  clients: number;
  date: string;
}

const STORAGE_KEY = "cf-adspend";

function load(): AdEntry[] {
  if (typeof window === "undefined") return [];
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : []; } catch { return []; }
}

export default function AdSpend() {
  const [entries, setEntries] = useState<AdEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({ platform: "Facebook", campaign: "", spent: "", leads: "", clients: "" });

  useEffect(() => { setEntries(load()); setMounted(true); }, []);

  const save = (list: AdEntry[]) => {
    setEntries(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const add = () => {
    if (!form.campaign.trim()) return;
    const entry: AdEntry = {
      id: Date.now().toString(),
      platform: form.platform,
      campaign: form.campaign.trim(),
      spent: parseFloat(form.spent) || 0,
      leads: parseInt(form.leads) || 0,
      clients: parseInt(form.clients) || 0,
      date: new Date().toLocaleDateString("en-US"),
    };
    save([entry, ...entries]);
    setForm({ platform: "Facebook", campaign: "", spent: "", leads: "", clients: "" });
    setShowForm(false);
  };

  const remove = (id: string) => save(entries.filter((e) => e.id !== id));

  const updateEntry = (id: string, field: keyof AdEntry, val: string) => {
    save(entries.map((e) => {
      if (e.id !== id) return e;
      if (field === "spent") return { ...e, spent: parseFloat(val) || 0 };
      if (field === "leads") return { ...e, leads: parseInt(val) || 0 };
      if (field === "clients") return { ...e, clients: parseInt(val) || 0 };
      return { ...e, [field]: val };
    }));
  };

  const totalSpent = entries.reduce((a, e) => a + e.spent, 0);
  const totalLeads = entries.reduce((a, e) => a + e.leads, 0);
  const totalClients = entries.reduce((a, e) => a + e.clients, 0);
  const avgCPL = totalLeads > 0 ? (totalSpent / totalLeads).toFixed(2) : "—";
  const avgCAC = totalClients > 0 ? (totalSpent / totalClients).toFixed(2) : "—";

  if (!mounted) return null;

  return (
    <Shell>
      <header className="mb-12">
        <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-3">Marketing</p>
        <h1 className="font-serif text-[48px] md:text-[56px] font-light text-ink tracking-tighter leading-[1.05]">
          Ad <span className="italic text-gold-deep">Spend</span>
        </h1>
        <p className="text-[15px] font-sans text-ink-muted mt-4 max-w-lg leading-relaxed">
          Record your ad campaigns. Track how much you spend and how many clients each one generates.
        </p>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
        <MiniStat label="Total spent" value={`$${totalSpent.toLocaleString()}`} />
        <MiniStat label="Leads" value={String(totalLeads)} />
        <MiniStat label="Clients" value={String(totalClients)} />
        <MiniStat label="CPL" value={avgCPL !== "—" ? `$${avgCPL}` : "—"} />
        <MiniStat label="CAC" value={avgCAC !== "—" ? `$${avgCAC}` : "—"} />
      </section>

      {!showForm ? (
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-espresso text-gold-light px-5 py-3 rounded-card text-[14px] font-sans font-semibold hover:bg-espresso-2 transition-colors mb-10">
          <Plus size={18} strokeWidth={1.5} /> Record campaign
        </button>
      ) : (
        <div className="bg-white border border-ink/[0.08] rounded-card p-8 mb-10">
          <div className="flex justify-between items-center mb-6">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep">New campaign</p>
            <button onClick={() => setShowForm(false)} className="text-ink-soft hover:text-ink"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-sans font-bold tracking-eyebrow uppercase text-ink-soft block mb-1.5">Platform</label>
              <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })} className="w-full bg-cream-deep border-0 border-b border-ink/[0.12] focus:border-ink px-3 py-2.5 text-[14px] font-sans text-ink outline-none rounded-t">
                <option>Facebook</option><option>Instagram</option><option>Google</option><option>TikTok</option><option>Other</option>
              </select>
            </div>
            <FormInput label="Campaign name" value={form.campaign} onChange={(v) => setForm({ ...form, campaign: v })} />
            <FormInput label="Spend ($)" value={form.spent} onChange={(v) => setForm({ ...form, spent: v })} type="number" />
            <FormInput label="Leads generated" value={form.leads} onChange={(v) => setForm({ ...form, leads: v })} type="number" />
            <FormInput label="Clients acquired" value={form.clients} onChange={(v) => setForm({ ...form, clients: v })} type="number" />
          </div>
          <button onClick={add} className="mt-6 bg-espresso text-gold-light px-6 py-3 rounded text-[14px] font-sans font-semibold hover:bg-espresso-2 transition-colors">Save</button>
        </div>
      )}

      {entries.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-serif italic text-[24px] text-gold-deep">No campaigns recorded yet</p>
          <p className="text-[14px] font-sans text-ink-soft mt-2">Record your first campaign to start tracking</p>
        </div>
      ) : (
        <div className="bg-white border border-ink/[0.08] rounded-card overflow-hidden">
          <div className="hidden md:grid grid-cols-7 gap-4 px-6 py-3 bg-cream-deep">
            {["Date", "Platform", "Campaign", "Spend", "Leads", "Clients", "CAC"].map((h) => (
              <span key={h} className={`text-[11px] font-sans font-bold tracking-eyebrow uppercase text-ink-soft ${["Spend","Leads","Clients","CAC"].includes(h) ? "text-right" : ""}`}>{h}</span>
            ))}
          </div>
          {entries.map((e) => (
            <div key={e.id} className="grid grid-cols-2 md:grid-cols-7 gap-4 px-6 py-4 border-t border-ink/[0.06] items-center group">
              <span className="text-[13px] font-sans text-ink-soft">{e.date}</span>
              <span className="text-[13px] font-sans text-ink">{e.platform}</span>
              <span className="text-[13px] font-sans text-ink font-medium"><EditableText value={e.campaign} onSave={(v) => updateEntry(e.id, "campaign", v)} /></span>
              <span className="font-serif italic text-[20px] text-ink text-right">$<EditableText value={String(e.spent)} onSave={(v) => updateEntry(e.id, "spent", v)} /></span>
              <span className="font-serif italic text-[20px] text-ink text-right"><EditableText value={String(e.leads)} onSave={(v) => updateEntry(e.id, "leads", v)} /></span>
              <span className="font-serif italic text-[20px] text-ink text-right"><EditableText value={String(e.clients)} onSave={(v) => updateEntry(e.id, "clients", v)} /></span>
              <div className="flex items-center justify-end gap-2">
                <span className="font-serif italic text-[20px] text-gold-deep">{e.clients > 0 ? `$${Math.round(e.spent / e.clients)}` : "—"}</span>
                <button onClick={() => remove(e.id)} className="text-danger/0 group-hover:text-danger/60 hover:!text-danger transition-colors ml-2"><X size={14} strokeWidth={1.5} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Shell>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-cream-deep rounded-card p-5">
      <p className="text-[11px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-2">{label}</p>
      <p className="font-serif italic text-[28px] leading-none text-ink">{value}</p>
    </div>
  );
}

function FormInput({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="text-[11px] font-sans font-bold tracking-eyebrow uppercase text-ink-soft block mb-1.5">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-cream-deep border-0 border-b border-ink/[0.12] focus:border-ink px-3 py-2.5 text-[14px] font-sans text-ink outline-none transition-colors rounded-t caret-gold" />
    </div>
  );
}
