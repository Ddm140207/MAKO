import Link from "next/link";

export const metadata = {
  title: "Terms of Service | MAKO",
  description: "Terms of Service for MAKO, the autonomous commerce and supply chain platform.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#05070d] text-[#f2efe8]">
      <div className="mx-auto max-w-[800px] px-5 py-24 md:px-8">
        <Link href="/" className="text-sm text-white/60 hover:text-white">← Back to MAKO</Link>
        <h1 className="mt-8 text-4xl font-medium tracking-[-0.04em] md:text-5xl">Terms of Service</h1>
        <p className="mt-2 text-sm text-white/50">Last updated: November 2026</p>
        <div className="mt-8 space-y-6 text-white/70 leading-7">
          <section>
            <h2 className="text-xl font-medium text-white">1. Acceptance</h2>
            <p>By accessing MAKO you agree to these terms. If you do not agree, do not use the service.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">2. Service</h2>
            <p>MAKO provides autonomous commerce and supply-chain tooling. AI agents research, negotiate, and prepare settlements, but consequential actions require human approval. MAKO does not guarantee supplier outcomes or payment success.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">3. Accounts</h2>
            <p>You are responsible for your credentials and workspace activity. Keep your account secure. MAKO is multi-tenant; data is isolated per workspace.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">4. Payments</h2>
            <p>USDC settlements execute on Solana only after explicit approval. MAKO never auto-executes payments. Failed or unconfigured providers are reported, not faked.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">5. Acceptable use</h2>
            <p>Do not use MAKO for fraud, sanctions evasion, or illegal procurement. Violations may result in account termination.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">6. Limitation of liability</h2>
            <p>MAKO is provided as-is. We are not liable for indirect or consequential damages arising from use of the service.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">7. Contact</h2>
            <p>Questions: <a href="mailto:noreply@mako.it.com" className="text-blue-300 hover:underline">noreply@mako.it.com</a></p>
          </section>
        </div>
      </div>
    </main>
  );
}
