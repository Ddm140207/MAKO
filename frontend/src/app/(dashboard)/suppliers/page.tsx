"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Supplier } from "@/types";

const supplierSchema = z.object({
  name: z.string().min(1),
  country: z.string().optional(),
  website: z.string().optional(),
});

type SupplierForm = z.infer<typeof supplierSchema>;

export default function SuppliersPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["suppliers"], queryFn: async () => (await api.get("/api/v1/suppliers")).data });
  const suppliers = Array.isArray(data) ? data : [];

  const form = useForm<SupplierForm>({ resolver: zodResolver(supplierSchema), defaultValues: { name: "", country: "", website: "" } });

  const create = useMutation({
    mutationFn: async (values: SupplierForm) => api.post("/api/v1/suppliers", values),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["suppliers"] }); form.reset(); },
  });

  const qualify = useMutation({
    mutationFn: async (id: string) => api.patch(`/api/v1/suppliers/${id}/qualify`, { verified: true }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["suppliers"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight">Supplier Network</h1>
        <p className="text-muted-foreground">Suppliers, research results, offers and commercial relationships.</p>
      </div>
      <Card className="bg-card border-border">
        <CardHeader><CardTitle>Add Supplier</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((values) => create.mutate(values))} className="flex gap-3 items-end flex-wrap">
            <div className="space-y-2"><Label>Name</Label><Input {...form.register("name")} className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>Country</Label><Input {...form.register("country")} className="bg-muted border-border" /></div>
            <div className="space-y-2"><Label>Website</Label><Input {...form.register("website")} className="bg-muted border-border" /></div>
            <Button type="submit" disabled={create.isPending}>Add</Button>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-2">
        {suppliers.map((s: Supplier) => (
          <Card key={s.id} className="bg-card border-border">
            <CardContent className="py-4 flex justify-between">
              <div>
                <div className="font-medium">{s.name}</div>
                <div className="text-sm text-muted-foreground">{s.country} {s.website}</div>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xs text-muted-foreground">{s.verified ? "verified" : "unverified"}</div>
                {!s.verified && <Button size="sm" variant="secondary" onClick={() => qualify.mutate(s.id)}>Qualify</Button>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
