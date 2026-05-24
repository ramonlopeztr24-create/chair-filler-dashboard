"use client";

import { useState, useEffect } from "react";
import Shell from "@/components/Shell";
import { Plus, X } from "lucide-react";

interface Client {
  id: string;
  name: string;
  phone: string;
  service: string;
  avgTicket: number;
  visits: number;
  notes: string;
  addedAt: string;
}

const STORAGE_KEY = "cf-clients";

function load(): Client[] {
  if (typeof window === "undefined") return [];
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : []; } catch { return []; }
}

export default function Clientes() {
  const [clients, setClients] = useState<Client[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", service: "", avgTicket: "", notes: "" });

  useEffect(() => { setClients(load()); setMounted(true); }, []);

  const save = (list: Client[]) => {
    setClients(list);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  };

  const addClient = () => {
    if (!form.name.trim()) return;
    const newClient: Client = {
      id: Date.now().toString(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      service: form.service.trim(),
      avgTicket: parseFloat(form.avgTicket) || 0,
      visits: 0,
      notes: form.notes.trim(),
      addedAt: new Date().toLocaleDateString("en-US"),
    };
    save([newClient, ...clients]);
    setForm({ name: "", phone: "", service: "", avgTicket: "", notes: "" });
    setShowForm(false);
  };

  const removeClient = (id: string) => save(clients.filter((c) => c.id !== id));
  const addMonth = (id: string) => save(clients.map((c) => c.id === id ? { ...c, visits: c.visits + 1 } : c));

  const totalMRR = clients.reduce((a, c) => a + c.avgTicket, 0);
  const totalCollected = clients.reduce((a, c) => a + c.avgTicket * c.visits, 0);

  if (!mounted) return null;

  return (
    <Shell>
      <header className="mb-12">
        <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep mb-3">
          Portfolio
        </p>
        <h1 className="font-serif text-[48px] md:text-[56px] font-light text-ink tracking-tighter leading-[1.05]">
          Sal<span className="italic text-gold-deep">ons</span>
        </h1>
        <p className="text-[15px] font-sans text-ink-muted mt-4 max-w-lg leading-relaxed">
          Manage your salon clients and track their subscriptions. Each active salon adds to your MRR.
        </p>
      </header>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <MiniStat label="Total salons" value={String(clients.length)} />
        <MiniStat label="Active months" value={String(clients.reduce((a, c) => a + c.visits, 0))} />
        <MiniStat label="Total collected" value={`$${totalCollected.toLocaleString()}`} />
        <MiniStat label="MRR" value={clients.length > 0 ? `$${totalMRR.toLocaleString()}` : "$0"} />
      </section>

      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-espresso text-gold-light px-5 py-3 rounded-card text-[14px] font-sans font-semibold hover:bg-espresso-2 transition-colors mb-10"
        >
          <Plus size={18} strokeWidth={1.5} />
          Add salon
        </button>
      ) : (
        <div className="bg-white border border-ink/[0.08] rounded-card p-8 mb-10">
          <div className="flex justify-between items-center mb-6">
            <p className="text-[12px] font-sans font-bold tracking-eyebrow uppercase text-gold-deep">New salon</p>
            <button onClick={() => setShowForm(false)} className="text-ink-soft hover:text-ink"><X size={18} strokeWidth={1.5} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput label="Salon name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <FormInput label="Owner phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
            <FormInput label="Plan / package" value={form.service} onChange={(v) => setForm({ ...form, service: v })} />
            <FormInput label="Monthly fee ($)" value={form.avgTicket} onChange={(v) => setForm({ ...form, avgTicket: v })} type="number" />
            <div className="md:col-span-2">
              <FormInput label="Notes" value={form.notes} onChange={(v) => setForm({ ...form, notes: v })} />
            </div>
          </div>
          <button onClick={addClient} className="mt-6 bg-espresso text-gold-light px-6 py-3 rounded text-[14px] font-sans font-semibold hover:bg-espresso-2 transition-colors">
            Save salon
          </button>
        </div>
      )}

      {clients.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-serif italic text-[24px] text-gold-deep">No salons registered yet</p>
          <p className="text-[14px] font-sans text-ink-soft mt-2">Your first salon client will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {clients.map((c) => (
            <div key={c.id} className="bg-white border border-ink/[0.08] rounded-card p-6 flex flex-col md:flex-row md:items-center gap-4 group">
              <div className="flex-1 min-w-0">
                <p className="text-[18px] font-sans font-semibold text-ink">{c.name}</p>
                <p className="text-[13px] font-sans text-ink-muted mt-1">
                  {c.service || "No plan"} &middot; ${c.avgTicket}/mo &middot; {c.phone || "No phone"}
                </p>
                {c.notes && <p className="text-[12px] font-sans text-ink-soft mt-1">{c.notes}</p>}
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="font-serif italic text-[32px] text-ink leading-none">{c.visits}</p>
                  <p className="text-[11px] font-sans text-ink-soft uppercase tracking-eyebrow mt-1">Months</p>
                </div>
                <div className="text-center">
                  <p className="font-serif italic text-[32px] text-gold-deep leading-none">${(c.avgTicket * c.visits).toLocaleString()}</p>
                  <p className="text-[11px] font-sans text-ink-soft uppercase tracking-eyebrow mt-1">Collected</p>
                </div>
                <button onClick={() => addMonth(c.id)} className="bg-cream-deep hover:bg-gold/20 text-ink px-4 py-2 rounded-chip text-[13px] font-sans font-semibold transition-colors">
                  + Month
                </button>
                <button onClick={() => removeClient(c.id)} className="text-danger/0 group-hover:text-danger/60 hover:!text-danger transition-colors">
                  <X size={16} strokeWidth={1.5} />
                </button>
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
      <p className="font-serif italic text-[32px] leading-none text-ink">{value}</p>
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
