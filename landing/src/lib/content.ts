export const lifecycle = [
  {
    slug: "discover",
    title: "Discover",
    number: "01",
    headline: "Find and qualify suppliers worldwide.",
    body: "MAKO uses Firecrawl to research manufacturers, extract product specs, pricing, and certifications from public sources. Every candidate is scored against your requirements before any human contact.",
    bullets: [
      "Multi-source supplier research across regions",
      "Automatic extraction of specs, MOQ, and lead times",
      "Qualification scoring against your criteria",
      "Evidence trail for every candidate",
    ],
  },
  {
    slug: "qualify",
    title: "Qualify",
    number: "02",
    headline: "Score manufacturers before contact.",
    body: "Before a dollar moves, MAKO verifies supplier legitimacy, financial health signals, and compliance posture. Risk is assessed and surfaced for approval.",
    bullets: [
      "Legitimacy and sanctions screening",
      "Financial and operational risk scoring",
      "Compliance documentation checks",
      "Approval gate before engagement",
    ],
  },
  {
    slug: "negotiate",
    title: "Negotiate",
    number: "03",
    headline: "Voice calls and structured offers.",
    body: "ElevenLabs-powered voice agents contact suppliers in their language, negotiate terms, and capture structured outcomes. Every call is transcribed and summarized.",
    bullets: [
      "Multilingual voice negotiation",
      "Structured offer capture and comparison",
      "Automatic follow-up scheduling",
      "Transcripts and summaries attached to the operation",
    ],
  },
  {
    slug: "approve",
    title: "Approve",
    number: "04",
    headline: "Human sign-off on consequential actions.",
    body: "No payment or binding commitment happens without explicit approval. Approvers see evidence, offers, risks, and the full operation context.",
    bullets: [
      "Approval thresholds per workspace policy",
      "Evidence and risk context for every decision",
      "Audit trail of who approved what and when",
      "Escalation for high-impact actions",
    ],
  },
  {
    slug: "settle",
    title: "Settle",
    number: "05",
    headline: "USDC transfer only after approval.",
    body: "Once approved, MAKO prepares the Solana USDC transfer or escrow. Settlement is verified on-chain and recorded in the operation.",
    bullets: [
      "USDC balances and transfers on Solana",
      "Escrow with release conditions",
      "On-chain verification and receipts",
      "Full financial audit trail",
    ],
  },
];

export const security = [
  { slug: "workspaces", title: "Workspaces", body: "Each organization gets isolated workspaces. Data, operations, and finances never cross tenant boundaries." },
  { slug: "roles", title: "Roles", body: "Role-based access control (RBAC) governs every action. Owners, admins, and members see only what their role permits." },
  { slug: "approvals", title: "Approvals", body: "Consequential actions require explicit human approval. Thresholds and approvers are configurable per workspace." },
  { slug: "audit-trail", title: "Audit trail", body: "Every tool call, decision, and payment is recorded with timestamps and actors for full traceability." },
  { slug: "escrow", title: "Escrow", body: "Funds are held in escrow until conditions are met, protecting both buyer and supplier." },
  { slug: "solana-policy", title: "Solana policy", body: "USDC transfers execute only inside workspace policy. If a provider is not connected, MAKO says so — no fabricated success." },
];
