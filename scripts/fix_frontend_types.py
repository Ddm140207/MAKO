import re
base="C:/Users/pator/Desktop/MAKO/frontend/src"

# overview
p=base+"/app/(dashboard)/overview/page.tsx"
s=open(p).read()
s=s.replace('taskList.filter((t: any) => t.status === "completed")','taskList.filter((t: Task) => t.status === "completed")')
s=s.replace('opList.slice(0, 8).map((o: any) =>','opList.slice(0, 8).map((o: Operation) =>')
s=s.replace('Object.entries(integ.data).map(([k, v]: any) =>','Object.entries(integ.data).map(([k, v]) =>')
s=s.replace('integ.data && Object.entries','integ.data && Object.entries')
# add imports
s=s.replace('import { Badge } from "@/components/ui/badge";','import { Badge } from "@/components/ui/badge";\nimport type { Task, Operation } from "@/types";')
open(p,"w").write(s)

# tasks
p=base+"/app/(dashboard)/tasks/page.tsx"
s=open(p).read()
s=s.replace('import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";','import { Card, CardContent } from "@/components/ui/card";')
s=s.replace('tasks.map((t: any) =>','tasks.map((t: Task) =>')
s=s.replace('import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";','import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";\nimport type { Task } from "@/types";')
open(p,"w").write(s)

# operations
p=base+"/app/(dashboard)/operations/page.tsx"
s=open(p).read()
s=s.replace('ops.map((o: any) =>','ops.map((o: Operation) =>')
s=s.replace('import { Badge } from "@/components/ui/badge";','import { Badge } from "@/components/ui/badge";\nimport type { Operation } from "@/types";')
open(p,"w").write(s)

# agents
p=base+"/app/(dashboard)/agents/page.tsx"
s=open(p).read()
s=s.replace('agents.map((a: any) =>','agents.map((a: Agent) =>')
s=s.replace('import { useState } from "react";','import { useState } from "react";\nimport type { Agent } from "@/types";')
open(p,"w").write(s)

# suppliers
p=base+"/app/(dashboard)/suppliers/page.tsx"
s=open(p).read()
s=s.replace('suppliers.map((s: any) =>','suppliers.map((s: Supplier) =>')
s=s.replace('import { useState } from "react";','import { useState } from "react";\nimport type { Supplier } from "@/types";')
open(p,"w").write(s)

# treasury
p=base+"/app/(dashboard)/treasury/page.tsx"
s=open(p).read()
s=s.replace('import { Badge } from "@/components/ui/badge";\n','')
s=s.replace('walletList.map((w: any) =>','walletList.map((w: Wallet) =>')
s=s.replace('txList.map((t: any) =>','txList.map((t: Transaction) =>')
s=s.replace('import { useState } from "react";','import { useState } from "react";\nimport type { Wallet, Transaction } from "@/types";')
open(p,"w").write(s)

# analytics
p=base+"/app/(dashboard)/analytics/page.tsx"
s=open(p).read()
s=s.replace('t.filter((x:any)=>x.status==="completed")','t.filter((x: Task)=>x.status==="completed")')
s=s.replace('t.filter((x:any)=>x.status==="failed")','t.filter((x: Task)=>x.status==="failed")')
s=s.replace('import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";','import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";\nimport type { Task } from "@/types";')
open(p,"w").write(s)

# integrations
p=base+"/app/(dashboard)/integrations/page.tsx"
s=open(p).read()
s=s.replace('Object.entries(data).map(([k, v]: any) =>','Object.entries(data).map(([k, v]) =>')
open(p,"w").write(s)

# page.tsx login
p=base+"/app/page.tsx"
s=open(p).read()
s=s.replace('} catch (err: any) {','} catch (err: unknown) {')
s=s.replace('setError(err?.response?.data?.detail || "Authentication failed");','const e = err as { response?: { data?: { detail?: string } } }; setError(e?.response?.data?.detail || "Authentication failed");')
open(p,"w").write(s)

# new-task
p=base+"/app/(dashboard)/new-task/page.tsx"
s=open(p).read()
s=s.replace('} catch (err: any) {','} catch (err: unknown) {')
s=s.replace('setError(err?.response?.data?.detail || "Failed to run operation");','const e = err as { response?: { data?: { detail?: string } } }; setError(e?.response?.data?.detail || "Failed to run operation");')
open(p,"w").write(s)

print("done")