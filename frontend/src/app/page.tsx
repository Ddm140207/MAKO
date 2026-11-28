"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTheme } from "next-themes";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { Loader2, PhoneCall, Search, ShieldCheck } from "lucide-react";
import { api, setToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
// next.config.ts uses basePath "/app"; a plain <img> does not add it automatically
const LOGO = "/app/assets/mako-logo.png";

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

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {message}
    </p>
  );
}

export default function LoginPage() {
  const router = useRouter();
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

  return (
    <div className="relative grid min-h-screen overflow-hidden bg-background lg:grid-cols-2">
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[40rem] -translate-x-1/2 rounded-full bg-foreground/5 blur-3xl"
        aria-hidden
      />

      {/* Brand panel (desktop) */}
      <aside className="relative hidden flex-col justify-between p-12 lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO} alt="MAKO" className="-ml-3 h-20 w-auto self-start invert dark:invert-0" />
        <div className="max-w-md space-y-8">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            From business intent to autonomous execution.
          </h1>
          <ul className="space-y-5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="liquid-glass flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-muted-foreground">The Autonomous Commerce &amp; Supply Chain Platform</p>
      </aside>

      {/* Form panel */}
      <main className="relative flex items-center justify-center p-6">
        <div className="liquid-glass w-full max-w-md rounded-3xl p-8">
          <div className="mb-6 flex justify-center lg:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="MAKO" className="h-12 w-auto invert dark:invert-0" />
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {mode === "login" ? "Sign in to manage your supply chain." : "Start in a minute. No credit card needed."}
            </p>
          </div>

          {GOOGLE_CLIENT_ID && (
            <>
              <div className="flex justify-center">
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
              </div>
              <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                <div className="h-px flex-1 bg-border" />
                or with email
                <div className="h-px flex-1 bg-border" />
              </div>
            </>
          )}

          {mode === "login" ? (
            <form onSubmit={loginForm.handleSubmit(submitLogin)} className="space-y-4" noValidate>
              <Field label="Email" error={loginForm.formState.errors.email?.message}>
                <Input type="email" autoComplete="email" placeholder="you@company.com" className="h-10" {...loginForm.register("email")} />
              </Field>
              <Field label="Password" error={loginForm.formState.errors.password?.message}>
                <Input type="password" autoComplete="current-password" placeholder="Your password" className="h-10" {...loginForm.register("password")} />
              </Field>
              <ErrorBox message={error} />
              <Button type="submit" className="h-10 w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Sign in
              </Button>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(submitRegister)} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" error={registerForm.formState.errors.full_name?.message}>
                  <Input autoComplete="name" placeholder="Ana Rojas" className="h-10" {...registerForm.register("full_name")} />
                </Field>
                <Field label="Company" error={registerForm.formState.errors.organization_name?.message}>
                  <Input autoComplete="organization" placeholder="Acme Corp" className="h-10" {...registerForm.register("organization_name")} />
                </Field>
              </div>
              <Field label="Email" error={registerForm.formState.errors.email?.message}>
                <Input type="email" autoComplete="email" placeholder="you@company.com" className="h-10" {...registerForm.register("email")} />
              </Field>
              <Field label="Password" error={registerForm.formState.errors.password?.message}>
                <Input type="password" autoComplete="new-password" placeholder="At least 8 characters" className="h-10" {...registerForm.register("password")} />
              </Field>
              <ErrorBox message={error} />
              <Button type="submit" className="h-10 w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Create account
              </Button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? "New to MAKO?" : "Already have an account?"}{" "}
            <button
              type="button"
              className="font-medium text-foreground underline-offset-4 hover:underline"
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
