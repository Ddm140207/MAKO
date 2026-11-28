import { notFound } from "next/navigation";
import Link from "next/link";
import { security } from "@/lib/content";

export function generateStaticParams() {
  return security.map((s) => ({ slug: s.slug }));
}

export default async function SecurityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = security.find((s) => s.slug === slug);
  if (!item) notFound();

  return (
    <main className="min-h-screen bg-[#05070d] text-[#f2efe8]">
      <div className="mx-auto max-w-[800px] px-5 py-24 md:px-8">
        <Link href="/" className="text-sm text-white/60 hover:text-white">← Back to MAKO</Link>
        <div className="mt-8 text-xs uppercase tracking-[0.18em] text-white/50">Permissioned by design</div>
        <h1 className="mt-4 text-4xl font-medium tracking-[-0.04em] md:text-6xl">{item.title}</h1>
        <p className="mt-6 text-lg leading-8 text-white/70">{item.body}</p>
        <div className="mt-12 flex gap-3">
          <Link href="/app" className="rounded-full bg-white px-5 py-3 text-sm font-medium text-[#05070d]">Open app</Link>
          <Link href="/" className="rounded-full border border-white/25 px-5 py-3 text-sm text-white">Back to home</Link>
        </div>
      </div>
    </main>
  );
}
