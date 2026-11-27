export interface Task { id: string; title: string; assigned_agent?: string | null; status: string; tool_permissions?: string[]; }
export interface Operation { id: string; title: string; status: string; created_at: string; }
export interface Agent { id: string; name: string; role: string; model: string; tools?: string[]; }
export interface Supplier { id: string; name: string; country?: string | null; website?: string | null; verified: boolean; }
export interface Wallet { id: string; label: string; address: string; usdc?: number | null; }
export interface Transaction { id: string; kind: string; amount_usd: number; currency: string; status: string; }
export interface IntegrationStatus { configured: boolean; [key: string]: unknown; }