"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Package, Plus, Scale, Send, CheckCircle2 } from "lucide-react";

const requestSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  quantity: z.number().min(1),
});
const offerSchema = z.object({
  supplier_id: z.string().min(1),
  price_usd: z.number().min(0.01),
  lead_time_days: z.number().min(0),
});
const poSchema = z.object({
  supplier_id: z.string().min(1),
  total_usd: z.number().min(0),
  terms: z.string().optional(),
});

type RequestRow = { id: string; title: string; status: string; quantity: number; unit: string; budget_usd?: number | null };
type SupplierRow = { id: string; name: string; verified: boolean };
type OfferRow = { id: string; supplier_id: string; price_usd: number; price_type: string; lead_time_days?: number | null };
type NegotiationRow = { id: string; supplier_id?: string | null; channel: string; status: string; summary?: string | null };
type PoRow = { id: string; supplier_id?: string | null; status: string; total_usd: number; terms?: string | null };

export default function ProcurementPage() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string>("");

  const { data: requests } = useQuery({ queryKey: ["procurement"], queryFn: async () => (await api.get("/api/v1/procurement/requests")).data });
  const { data: suppliers } = useQuery({ queryKey: ["suppliers"], queryFn: async () => (await api.get("/api/v1/suppliers")).data });
  const { data: offers } = useQuery({ queryKey: ["offers", selected], queryFn: async () => (await api.get(`/api/v1/procurement/requests/${selected}/offers`)).data, enabled: !!selected });
  const { data: negotiations } = useQuery({ queryKey: ["negotiations", selected], queryFn: async () => (await api.get(`/api/v1/procurement/requests/${selected}/negotiations`)).data, enabled: !!selected });
  const { data: purchaseOrders } = useQuery({ queryKey: ["purchase-orders"], queryFn: async () => (await api.get("/api/v1/procurement/purchase-orders")).data });

  const requestList = Array.isArray(requests) ? requests : [];
  const supplierList = Array.isArray(suppliers) ? suppliers : [];
  const offerList = Array.isArray(offers) ? offers : [];
  const negotiationList = Array.isArray(negotiations) ? negotiations : [];
  const poList = Array.isArray(purchaseOrders) ? purchaseOrders : [];
  const current = requestList.find((r: RequestRow) => r.id === selected);
  const supplierName = (id?: string | null) => supplierList.find((s: SupplierRow) => s.id === id)?.name || "Proveedor";

  const requestForm = useForm<z.infer<typeof requestSchema>>({ resolver: zodResolver(requestSchema), defaultValues: { title: "", description: "", quantity: 1 } });
  const offerForm = useForm<z.infer<typeof offerSchema>>({ resolver: zodResolver(offerSchema), defaultValues: { supplier_id: "", price_usd: 0, lead_time_days: 0 } });
  const poForm = useForm<z.infer<typeof poSchema>>({ resolver: zodResolver(poSchema), defaultValues: { supplier_id: "", total_usd: 0, terms: "Neto 30 días" } });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["procurement"] });
    qc.invalidateQueries({ queryKey: ["offers", selected] });
    qc.invalidateQueries({ queryKey: ["negotiations", selected] });
    qc.invalidateQueries({ queryKey: ["purchase-orders"] });
  };

  const createRequest = useMutation({ mutationFn: async (v: z.infer<typeof requestSchema>) => api.post("/api/v1/procurement/requests", v), onSuccess: () => { invalidate(); requestForm.reset({ title: "", description: "", quantity: 1 }); } });
  const addOffer = useMutation({ mutationFn: async (v: z.infer<typeof offerSchema>) => api.post(`/api/v1/procurement/requests/${selected}/offers`, { ...v, price_type: "quoted" }), onSuccess: () => { invalidate(); offerForm.reset({ supplier_id: "", price_usd: 0, lead_time_days: 0 }); } });
  const addNegotiation = useMutation({ mutationFn: async (supplierId: string) => api.post(`/api/v1/procurement/requests/${selected}/negotiations`, { supplier_id: supplierId, channel: "voice", summary: "Negociación iniciada" }), onSuccess: invalidate });
  const createPo = useMutation({ mutationFn: async (v: z.infer<typeof poSchema>) => api.post("/api/v1/procurement/purchase-orders", { ...v, procurement_request_id: selected }), onSuccess: () => { invalidate(); poForm.reset({ supplier_id: "", total_usd: 0, terms: "Neto 30 días" }); } });
  const updateRequestStatus = useMutation({ mutationFn: async (status: string) => api.patch(`/api/v1/procurement/requests/${selected}/status`, { status }), onSuccess: invalidate });
  const updatePoStatus = useMutation({ mutationFn: async ({ id, status }: { id: string; status: string }) => api.patch(`/api/v1/procurement/purchase-orders/${id}/status`, { status }), onSuccess: invalidate });
  const settlePo = useMutation({ mutationFn: async (id: string) => api.post(`/api/v1/procurement/purchase-orders/${id}/settle`, { amount_sol: 0 }), onSuccess: invalidate });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">Solicitudes de compra</h1>
          <p className="text-muted-foreground">Crea una solicitud, compara ofertas y paga con confianza.</p>
        </div>
      </div>

      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Nueva solicitud</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={requestForm.handleSubmit((v) => createRequest.mutate(v))} className="grid gap-3 md:grid-cols-4">
            <div className="md:col-span-2"><Label>¿Qué necesitas?</Label><Input {...requestForm.register("title")} placeholder="Paneles solares industriales" className="bg-muted border-border" /></div>
            <div className="md:col-span-2"><Label>Detalles</Label><Input {...requestForm.register("description")} placeholder="Especificaciones, destino, restricciones" className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>Cantidad</Label><Input type="number" {...requestForm.register("quantity", { valueAsNumber: true })} className="bg-muted border-border" /></div>
            <div className="md:col-span-3 flex items-end"><Button type="submit" disabled={createRequest.isPending} className="gap-2"><Plus size={15} />Crear solicitud</Button></div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          <h2 className="text-sm font-medium">Solicitudes</h2>
          {requestList.length === 0 && (
            <Card className="bg-card border-border"><CardContent className="py-10 text-center text-sm text-muted-foreground">Aún no hay solicitudes. Crea una arriba para empezar a buscar proveedores.</CardContent></Card>
          )}
          {requestList.map((r: RequestRow) => (
            <button key={r.id} type="button" onClick={() => setSelected(r.id)} className={cn("w-full rounded-xl border bg-card p-4 text-left transition hover:bg-accent/40", selected === r.id ? "border-foreground/30" : "border-border")}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-medium">{r.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{r.quantity} {r.unit}{r.budget_usd ? ` · presupuesto $${r.budget_usd}` : ""}</div>
                </div>
                <Badge variant="secondary">{r.status}</Badge>
              </div>
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {!current && (
            <Card className="bg-card border-border"><CardContent className="flex h-full min-h-[280px] flex-col items-center justify-center text-center text-sm text-muted-foreground"><Package size={22} className="mb-3" />Elige una solicitud para ver sus ofertas, negociaciones y órdenes de compra.</CardContent></Card>
          )}
          {current && (
            <>
              <Card className="bg-card border-border">
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div>
                    <CardTitle>{current.title}</CardTitle>
                    <p className="mt-1 text-xs text-muted-foreground">{current.quantity} {current.unit} · {current.status}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <Button size="sm" variant="secondary" onClick={() => updateRequestStatus.mutate("sourcing")}>Buscando</Button>
                    <Button size="sm" variant="secondary" onClick={() => updateRequestStatus.mutate("negotiating")}>Negociando</Button>
                    <Button size="sm" variant="secondary" onClick={() => updateRequestStatus.mutate("approval_required")}>Pedir aprobación</Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium"><Scale size={15} /> Ofertas</div>
                    {offerList.length === 0 && <p className="text-xs text-muted-foreground">Aún no hay ofertas.</p>}
                    {offerList.map((o: OfferRow) => (
                      <div key={o.id} className="flex items-center justify-between border-b border-border py-2 text-sm">
                        <span>{supplierName(o.supplier_id)}</span>
                        <span className="text-muted-foreground">${o.price_usd} · {o.lead_time_days || 0}d</span>
                      </div>
                    ))}
                    <form onSubmit={offerForm.handleSubmit((v) => addOffer.mutate(v))} className="mt-3 grid gap-2 sm:grid-cols-4">
                      <select {...offerForm.register("supplier_id")} className="h-9 rounded-md border border-border bg-muted px-2 text-sm">
                        <option value="">Proveedor</option>
                        {supplierList.map((s: SupplierRow) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      <Input type="number" placeholder="Precio" {...offerForm.register("price_usd", { valueAsNumber: true })} className="bg-muted border-border" />
                      <Input type="number" placeholder="Días de entrega" {...offerForm.register("lead_time_days", { valueAsNumber: true })} className="bg-muted border-border" />
                      <Button type="submit" size="sm" variant="secondary">Agregar oferta</Button>
                    </form>
                  </div>

                  <div>
                    <div className="mb-2 text-sm font-medium">Negociaciones</div>
                    {negotiationList.length === 0 && <p className="text-xs text-muted-foreground">Aún no hay negociaciones.</p>}
                    {negotiationList.map((n: NegotiationRow) => (
                      <div key={n.id} className="flex items-center justify-between border-b border-border py-2 text-sm">
                        <span>{supplierName(n.supplier_id)}</span>
                        <span className="text-muted-foreground">{n.status}</span>
                      </div>
                    ))}
                    {supplierList[0] && <Button size="sm" variant="secondary" className="mt-2" onClick={() => addNegotiation.mutate(supplierList[0].id)}>Iniciar negociación</Button>}
                  </div>

                  <div>
                    <div className="mb-2 text-sm font-medium">Órdenes de compra</div>
                    {poList.length === 0 && <p className="text-xs text-muted-foreground">Aún no hay órdenes de compra.</p>}
                    {poList.map((p: PoRow) => (
                      <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 text-sm">
                        <span>{supplierName(p.supplier_id)} · ${p.total_usd}</span>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary">{p.status}</Badge>
                          <Button size="sm" variant="secondary" onClick={() => updatePoStatus.mutate({ id: p.id, status: "sent" })}><Send size={12} /></Button>
                          <Button size="sm" variant="secondary" onClick={() => updatePoStatus.mutate({ id: p.id, status: "confirmed" })}><CheckCircle2 size={12} /></Button>
                          <Button size="sm" variant="secondary" onClick={() => settlePo.mutate(p.id)}>Pagar</Button>
                        </div>
                      </div>
                    ))}
                    <form onSubmit={poForm.handleSubmit((v) => createPo.mutate(v))} className="mt-3 grid gap-2 sm:grid-cols-4">
                      <select {...poForm.register("supplier_id")} className="h-9 rounded-md border border-border bg-muted px-2 text-sm">
                        <option value="">Proveedor</option>
                        {supplierList.map((s: SupplierRow) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                      <Input type="number" placeholder="Total" {...poForm.register("total_usd", { valueAsNumber: true })} className="bg-muted border-border" />
                      <Input placeholder="Condiciones" {...poForm.register("terms")} className="bg-muted border-border" />
                      <Button type="submit" size="sm" variant="secondary">Crear orden</Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
