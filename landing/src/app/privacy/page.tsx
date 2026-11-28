import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | MAKO",
  description: "Privacy Policy for MAKO, the autonomous commerce and supply chain platform.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#05070d] text-[#f2efe8]">
      <div className="mx-auto max-w-[800px] px-5 py-24 md:px-8">
        <Link href="/" className="text-sm text-white/60 hover:text-white">← Back to MAKO</Link>
        <h1 className="mt-8 text-4xl font-medium tracking-[-0.04em] md:text-5xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-white/50">Last updated: November 2026</p>
        <div className="mt-8 space-y-6 text-white/70 leading-7">
          <section>
            <h2 className="text-xl font-medium text-white">1. Data we collect</h2>
            <p>Account info (email, name), workspace data, operations, and audit logs. Voice recordings are transcribed and stored as text.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">2. How we use it</h2>
            <p>To provide and improve the service, coordinate agents, and maintain audit trails. We do not sell personal data.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">3. Storage & security</h2>
            <p>Data is stored per-tenant with row-level isolation. Secrets (API keys) are never exposed to the client. Payments use on-chain verification.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">4. Third parties</h2>
            <p>MAKO integrates Firecrawl, ElevenLabs, Solana, OpenRouter, Resend. Each has its own privacy policy. We only send data needed for the operation.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">5. Retention</h2>
            <p>Data is retained while your account is active. You may request deletion by contacting us.</p>
          </section>
          <section>
            <h2 className="text-xl font-medium text-white">6. Contact</h2>
            <p>Privacy questions: <a href="mailto:noreply@mako.it.com" className="text-blue-300 hover:underline">noreply@mako.it.com</a></p>
          </section>
        </div>
      </div>
    </main>
  );
}
