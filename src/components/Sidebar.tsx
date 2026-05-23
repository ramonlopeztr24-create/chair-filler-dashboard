"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  DollarSign,
  Calculator,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { label: "Calculator", icon: Calculator, href: "/calculadora" },
  { label: "Clients", icon: Users, href: "/clientes" },
  { label: "Ad Spend", icon: DollarSign, href: "/ad-spend" },
  { label: "Revenue", icon: TrendingUp, href: "/revenue" },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-5 left-5 z-50 lg:hidden bg-espresso text-gold-light p-2.5 rounded-card"
        aria-label="Open menu"
      >
        <Menu size={20} strokeWidth={1.5} />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-espresso-2/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full w-[264px] bg-espresso z-50
          flex flex-col py-10 px-6
          transition-transform duration-300
          lg:translate-x-0
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-5 right-5 text-on-dark-mute lg:hidden"
          aria-label="Close menu"
        >
          <X size={20} strokeWidth={1.5} />
        </button>

        <div className="mb-16">
          <h1 className="font-serif text-[22px] font-light text-on-dark tracking-tight">
            Chair<span className="italic text-gold">Filler</span>
          </h1>
          <p className="text-[11px] font-sans tracking-eyebrow uppercase text-on-dark-mute mt-1">
            Internal Panel
          </p>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`
                  relative flex items-center gap-3.5 px-4 py-3 rounded-lg
                  text-[14px] font-sans transition-colors duration-200
                  ${
                    active
                      ? "text-gold-light font-semibold bg-white/[0.06]"
                      : "text-on-dark-mute hover:text-on-dark hover:bg-white/[0.04]"
                  }
                `}
              >
                {active && (
                  <span className="absolute left-0 w-[3px] h-5 bg-gold rounded-r-full" />
                )}
                <item.icon size={18} strokeWidth={1.5} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="pt-6 border-t border-white/[0.08]">
          <p className="text-[12px] text-on-dark-mute font-sans">
            ChairFiller v1.0
          </p>
        </div>
      </aside>
    </>
  );
}
