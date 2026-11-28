"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTheme } from "next-themes";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { ArrowRight, Loader2, PhoneCall, Search, ShieldCheck } from "lucide-react";
import { api, setToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
// next.config.ts uses basePath "/app"; a plain <img> does not add it automatically
const LOGO = "/app/assets/mako-logo.png";
const EASE = [0.22, 1, 0.36, 1] as const;

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

const registerSchema = z.object({
  full_name: z.string().min(1, "Enter your name"),
  organization_name: z.string().min(1, "Enter your company name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "At least 8 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

const FEATURES = [
  { icon: Search, title: "Find suppliers", text: "Agents research and compare offers across the web." },
  { icon: PhoneCall, title: "Negotiate by voice", text: "AI calls suppliers and brings back the best terms." },
  { icon: ShieldCheck, title: "Pay with approval", text: "USDC payments on Solana, only after you approve." },
];

const ROTATING = ["execution.", "sourcing.", "negotiation.", "settlement."];

/** Words that slide up one by one. */
function RevealWords({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-1 align-bottom" aria-hidden>
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: "110%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, ease: EASE, delay: delay + i * 0.08 }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Cycles through words with a blur/slide swap. */
function RotatingWord() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % ROTATING.length), 2600);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <span className="relative block h-[1.15em] overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={ROTATING[i]}
          className="text-shimmer absolute left-0 top-0 block whitespace-nowrap"
          initial={reduce ? false : { y: "100%", opacity: 0, filter: "blur(8px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={reduce ? undefined : { y: "-100%", opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {ROTATING[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-xs text-destructive"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          key={message}
          role="alert"
          initial={{ opacity: 0, x: 0 }}
          animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function SubmitButton({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 400, damping: 22 }}>
      <Button type="submit" className="btn-shine group h-11 w-full text-sm font-medium shadow-lg shadow-foreground/10" disabled={loading}>
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {children}
        {!loading && <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
      </Button>
    </motion.div>
  );
}

const inputCls = "h-11 transition-all duration-200 focus-visible:-translate-y-px focus-visible:shadow-[0_0_0_4px_color-mix(in_oklab,var(--foreground)_10%,transparent)]";

export default function LoginPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { full_name: "", organization_name: "", email: "", password: "" },
  });

  useEffect(() => {
    if (localStorage.getItem("mako_token")) router.replace("/new-task");
  }, [router]);

  async function authenticate(path: string, body: unknown, fallback: string) {
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post(path, body);
      setToken(data.access_token);
      router.replace("/new-task");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(typeof e?.response?.data?.detail === "string" ? e.response.data.detail : fallback);
      setLoading(false);
    }
  }

  const submitLogin = (v: LoginForm) => authenticate("/api/v1/auth/login", v, "Could not sign in");
  const submitRegister = (v: RegisterForm) => authenticate("/api/v1/auth/register", v, "Could not create the account");
  const submitGoogle = (credential?: string) => {
    if (credential) authenticate("/api/v1/auth/google", { credential }, "Google sign-in failed");
  };

  function switchMode(next: "login" | "register") {
    setMode(next);
    setError("");
  }

  const drift = (x: number, y: number, d: number) =>
    reduce ? {} : { animate: { x: [0, x, 0], y: [0, y, 0] }, transition: { duration: d, repeat: Infinity, ease: "easeInOut" as const } };

  return (
    <div className="relative grid min-h-screen overflow-hidden bg-background lg:grid-cols-2">
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden />
      <motion.div
        className="pointer-events-none absolute -top-40 left-1/4 h-96 w-[34rem] rounded-full bg-foreground/[0.06] blur-3xl"
        aria-hidden
        {...drift(60, 40, 14)}
      />
      <motion.div
        className="pointer-events-none absolute -bottom-40 right-0 h-96 w-[30rem] rounded-full bg-foreground/[0.05] blur-3xl"
        aria-hidden
        {...drift(-50, -30, 18)}
      />

      {/* Brand panel (desktop) */}
      <aside className="relative hidden flex-col justify-between p-12 lg:flex">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="self-start"
        >
          <motion.div {...(reduce ? {} : { animate: { y: [0, -5, 0] }, transition: { duration: 6, repeat: Infinity, ease: "easeInOut" } })}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="MAKO" className="-ml-3 h-20 w-auto invert dark:invert-0" />
          </motion.div>
        </motion.div>

        <div className="max-w-md space-y-8">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            <RevealWords text="From business intent to autonomous" delay={0.2} />
            <RotatingWord />
          </h1>
          <ul className="space-y-5">
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <motion.li
                key={title}
                className="group flex items-start gap-4"
                initial={reduce ? false : { opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.9 + i * 0.12 }}
                whileHover={reduce ? undefined : { x: 6 }}
              >
                <span className="liquid-glass flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        <motion.p
          className="text-xs text-muted-foreground"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.8 }}
        >
          The Autonomous Commerce &amp; Supply Chain Platform
        </motion.p>
      </aside>

      {/* Form panel */}
      <main className="relative flex items-center justify-center p-6">
        <motion.div
          className="liquid-glass w-full max-w-md rounded-3xl p-8"
          initial={reduce ? false : { opacity: 0, y: 32, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
        >
          <div className="mb-6 flex justify-center lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="MAKO" className="h-14 w-auto invert dark:invert-0" />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="mb-6"
            >
              <h2 className="text-2xl font-semibold tracking-tight">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {mode === "login" ? "Sign in to manage your supply chain." : "Start in a minute. No credit card needed."}
              </p>
            </motion.div>
          </AnimatePresence>

          {GOOGLE_CLIENT_ID && (
            <>
              <motion.div
                className="flex justify-center"
                whileHover={reduce ? undefined : { y: -2, scale: 1.01 }}
                whileTap={reduce ? undefined : { scale: 0.98 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                  <GoogleLogin
                    onSuccess={(r) => submitGoogle(r.credential)}
                    onError={() => setError("Google sign-in failed")}
                    theme={resolvedTheme === "light" ? "outline" : "filled_black"}
                    shape="pill"
                    size="large"
                    text="continue_with"
                    width="336"
                  />
                </GoogleOAuthProvider>
              </motion.div>
              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                <div className="h-px flex-1 bg-border" />
                or with email
                <div className="h-px flex-1 bg-border" />
              </div>
            </>
          )}

          <AnimatePresence mode="wait" initial={false}>
            {mode === "login" ? (
              <motion.form
                key="login"
                onSubmit={loginForm.handleSubmit(submitLogin)}
                className="space-y-4"
                noValidate
                initial={reduce ? false : { opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: 16 }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                <Field label="Email" error={loginForm.formState.errors.email?.message}>
                  <Input type="email" autoComplete="email" placeholder="you@company.com" className={inputCls} {...loginForm.register("email")} />
                </Field>
                <Field label="Password" error={loginForm.formState.errors.password?.message}>
                  <Input type="password" autoComplete="current-password" placeholder="Your password" className={inputCls} {...loginForm.register("password")} />
                </Field>
                <ErrorBox message={error} />
                <SubmitButton loading={loading}>Sign in</SubmitButton>
              </motion.form>
            ) : (
              <motion.form
                key="register"
                onSubmit={registerForm.handleSubmit(submitRegister)}
                className="space-y-4"
                noValidate
                initial={reduce ? false : { opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? undefined : { opacity: 0, x: -16 }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full name" error={registerForm.formState.errors.full_name?.message}>
                    <Input autoComplete="name" placeholder="Ana Rojas" className={inputCls} {...registerForm.register("full_name")} />
                  </Field>
                  <Field label="Company" error={registerForm.formState.errors.organization_name?.message}>
                    <Input autoComplete="organization" placeholder="Acme Corp" className={inputCls} {...registerForm.register("organization_name")} />
                  </Field>
                </div>
                <Field label="Email" error={registerForm.formState.errors.email?.message}>
                  <Input type="email" autoComplete="email" placeholder="you@company.com" className={inputCls} {...registerForm.register("email")} />
                </Field>
                <Field label="Password" error={registerForm.formState.errors.password?.message}>
                  <Input type="password" autoComplete="new-password" placeholder="At least 8 characters" className={inputCls} {...registerForm.register("password")} />
                </Field>
                <ErrorBox message={error} />
                <SubmitButton loading={loading}>Create account</SubmitButton>
              </motion.form>
            )}
          </AnimatePresence>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? "New to MAKO?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="group relative font-medium text-foreground"
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Create an account" : "Sign in"}
              <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-foreground transition-transform duration-300 group-hover:scale-x-100" />
            </button>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
