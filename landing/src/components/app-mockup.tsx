"use client";

import Image from "next/image";
import { Globe2, Handshake, Truck, Wallet, Plus, ListTodo, Briefcase, Wallet as WalletIcon, ShoppingCart, CheckCircle, Phone, ScrollText, HardDrive, Settings, LayoutDashboard, Building2, BarChart3 } from "lucide-react";

type View = "new-task" | "operations" | "procurement" | "treasury";

const navItems = [
  { icon: Plus, label: "New Task", active: (v: View) => v === "new-task" },
  { icon: LayoutDashboard, label: "Overview" },
  { icon: ListTodo, label: "Task Center" },
  { icon: Briefcase, label: "Operations", active: (v: View) => v === "operations" },
  { icon: Building2, label: "Supplier Network" },
  { icon: ShoppingCart, label: "Procurement", active: (v: View) => v === "procurement" },
  { icon: CheckCircle, label: "Approvals" },
  { icon: Phone, label: "Communication" },
  { icon: WalletIcon, label: "Treasury", active: (v: View) => v === "treasury" },
  { icon: BarChart3, label: "Analytics" },
  { icon: ScrollText, label: "Audit Log" },
  { icon: HardDrive, label: "Knowledge" },
  { icon: Settings, label: "Settings" },
];

export default function AppMockup({ view = "new-task", className = "" }: { view?: View; className?: string }) {
  return (
    <div className={`liquid-glass overflow-hidden rounded-2xl ${className}`}>
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b border-white/8 bg-[#070a12] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
        <div className="ml-3 flex-1 rounded-md bg-white/5 px-3 py-1 text-[11px] text-white/70 shadow-sm">mako.it.com/app/{view}</div>
      </div>
      <div className="flex h-[420px]">
        {/* sidebar */}
        <aside className="hidden w-52 shrink-0 border-r border-white/8 bg-[#070a12] p-3 sm:block">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <Image src="/assets/mako-logo.png" alt="" width={44} height={22} className="rounded h-5 w-auto" />
            <span className="text-sm font-semibold tracking-tight text-white">MAKO</span>
          </div>
          <nav className="mt-4 flex flex-col gap-4">
            {["Workspace", "Commerce", "Finance", "System"].map((group) => (
              <div key={group}>
                <div className="mb-1 px-2 text-[9px] font-medium uppercase tracking-widest text-white/70">{group}</div>
                <div className="flex flex-col gap-0.5">
                  {navItems
                    .filter((it) => {
                      if (group === "Workspace") return ["New Task", "Overview", "Task Center", "Operations"].includes(it.label);
                      if (group === "Commerce") return ["Supplier Network", "Procurement", "Approvals", "Communication"].includes(it.label);
                      if (group === "Finance") return ["Treasury", "Analytics"].includes(it.label);
                      return ["Audit Log", "Knowledge", "Settings"].includes(it.label);
                    })
                    .map((it) => {
                      const Icon = it.icon;
                      const isActive = it.active?.(view);
                      return (
                        <div
                          key={it.label}
                          className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] ${
                            isActive ? "bg-white/10 text-white" : "text-white/70"
                          }`}
                        >
                          <Icon size={13} />
                          {it.label}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </nav>
        </aside>
        {/* main */}
        <div className="flex-1 overflow-hidden bg-[#0b1018] p-5">
          {view === "new-task" && <NewTaskView />}
          {view === "operations" && <OperationsView />}
          {view === "procurement" && <ProcurementView />}
          {view === "treasury" && <TreasuryView />}
        </div>
      </div>
    </div>
  );
}

function NewTaskView() {
  return (
    <div className="flex flex-col items-center pt-4 text-center">
      <div className="mb-3 h-16 w-16 rounded-full bg-[radial-gradient(circle_at_30%_20%,#bfdbfe,#3b82f6_42%,#1e3a8a_88%)] shadow-[0_0_40px_rgba(59,130,246,0.35)]" />
      <div className="text-base font-semibold tracking-tight text-white">What do you need to get done?</div>
      <div className="mt-1 max-w-sm text-xs text-white/70">Describe the outcome. MAKO plans the work and executes.</div>
      <div className="mt-4 w-full max-w-md rounded-xl border border-white/10 bg-white/5 p-3 text-left">
        <div className="min-h-[60px] text-xs text-white/70">e.g. I need 200 industrial solar panels from Asian manufacturers at the best total landed cost in Costa Rica.</div>
        <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-2">
          <div className="flex items-center gap-1">
            <span className="rounded-md px-2 py-1 text-[10px] text-white/70">+ Attach</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="rounded-md p-1 text-white/70">🎤</span>
            <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-medium text-black">Delegate to MAKO ↗</span>
          </div>
        </div>
      </div>
      <div className="mt-3 grid w-full max-w-md grid-cols-2 gap-2 text-left">
        {[
          { icon: Globe2, title: "Source suppliers", text: "Find and qualify suppliers." },
          { icon: Handshake, title: "Negotiate pricing", text: "Contact and negotiate." },
          { icon: Truck, title: "Coordinate logistics", text: "Plan shipping end to end." },
          { icon: Wallet, title: "Settle securely", text: "Prepare USDC payment." },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="rounded-lg border border-white/10 bg-white/5 p-2.5">
              <Icon size={12} className="mb-1.5 text-white/70" />
              <div className="text-[11px] font-medium text-white">{s.title}</div>
              <div className="mt-0.5 text-[10px] text-white/70">{s.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OperationsView() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm font-semibold text-white">Operations</div>
        <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-medium text-black">New operation</span>
      </div>
      {[
        ["Solar panels sourcing", "Active", "Researching suppliers"],
        ["Supplier negotiation", "Active", "Calling mill #3"],
        ["USDC settlement", "Pending approval", "Awaiting sign-off"],
        ["Logistics replan", "Completed", "Rerouted to Limón"],
      ].map(([title, status, sub]) => (
        <div key={title} className="flex items-center justify-between rounded-lg border border-white/8 bg-white/5 px-3 py-2.5">
          <div>
            <div className="text-[12px] font-medium text-white">{title}</div>
            <div className="text-[10px] text-white/70">{sub}</div>
          </div>
          <span className={`rounded-full px-2 py-0.5 text-[9px] font-medium ${status === "Active" ? "bg-blue-500/15 text-blue-300" : status === "Completed" ? "bg-green-500/15 text-green-300" : "bg-amber-500/15 text-amber-300"}`}>{status}</span>
        </div>
      ))}
    </div>
  );
}

function ProcurementView() {
  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-white">Procurement</div>
      <div className="grid grid-cols-3 gap-2">
        {[
          ["Suppliers", "24"],
          ["Open RFQs", "7"],
          ["Pending approvals", "3"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-white/8 bg-white/5 p-2.5">
            <div className="text-[10px] text-white/70">{k}</div>
            <div className="mt-1 text-lg font-semibold text-white">{v}</div>
          </div>
        ))}
      </div>
      {[
        ["Tier-1 manufacturers", "Qualified", "12"],
        ["Pending quotes", "In review", "5"],
        ["Approved suppliers", "Active", "18"],
      ].map(([title, status, n]) => (
        <div key={title} className="flex items-center justify-between rounded-lg border border-white/8 bg-white/5 px-3 py-2.5">
          <div className="text-[12px] font-medium text-white">{title}</div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/70">{n}</span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-medium text-white/70">{status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function TreasuryView() {
  return (
    <div className="space-y-3">
      <div className="text-sm font-semibold text-white">Treasury</div>
      <div className="rounded-xl border border-white/8 bg-white/5 p-4">
        <div className="text-[10px] text-white/70">USDC balance</div>
        <div className="mt-1 text-2xl font-semibold text-white">12,400.00</div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-2/3 rounded-full bg-white" />
        </div>
        <div className="mt-3 flex gap-2">
          <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-medium text-black">Approve to release</span>
          <span className="rounded-md border border-white/10 px-2.5 py-1 text-[10px] text-white/70">View ledger</span>
        </div>
      </div>
      {[
        ["Solar panels sourcing", "Pending", "4,200 USDC"],
        ["Supplier escrow", "Held", "8,200 USDC"],
      ].map(([title, status, amt]) => (
        <div key={title} className="flex items-center justify-between rounded-lg border border-white/8 bg-white/5 px-3 py-2.5">
          <div className="text-[12px] font-medium text-white">{title}</div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-white/70">{amt}</span>
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-medium text-amber-300">{status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
