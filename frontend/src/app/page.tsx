"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, setToken, API_BASE } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// plain img (next/image optimizer 404s with basePath)
import InteractiveDotGrid from "@/components/aicanvas/dot-grid";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
  full_name: z.string().min(1),
  organization_name: z.string().min(1),
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [landingUrl, setLandingUrl] = useState("https://mako.it.com");

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: "demo@mako.ai", password: "pass1234" } });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema), defaultValues: { email: "demo@mako.ai", password: "pass1234", full_name: "Demo User", organization_name: "Demo Org" } });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const at = params.get("access_token");
    if (at) {
      setToken(at);
      window.history.replaceState({}, "", window.location.pathname);
      router.replace("/new-task");
      return;
    }
    const oe = params.get("oauth_error");
    if (oe) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError(`Google sign-in failed: ${oe}`);
      window.history.replaceState({}, "", window.location.pathname);
    }
    if (localStorage.getItem("mako_token")) router.replace("/new-task");
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      setLandingUrl("http://127.0.0.1:3001");
    }
  }, [router]);

  async function submitLogin(values: LoginForm) {
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/api/v1/auth/login", values);
      setToken(data.access_token);
      router.replace("/new-task");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(e?.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function submitRegister(values: RegisterForm) {
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/api/v1/auth/register", values);
      setToken(data.access_token);
      router.replace("/new-task");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(e?.response?.data?.detail || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <InteractiveDotGrid showLabel={false}>
      <Card className="liquid-glass w-full max-w-md">
        <CardHeader className="flex flex-col items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/app/assets/mako-logo.png" alt="MAKO" width={96} height={48} className="h-12 w-auto" />
          <CardTitle className="text-2xl">MAKO</CardTitle>
          <p className="text-sm text-muted-foreground">The Autonomous Commerce & Supply Chain Platform</p>
        </CardHeader>
        <CardContent>
          {mode === "login" ? (
            <form onSubmit={loginForm.handleSubmit(submitLogin)} className="space-y-4">
              <div>
                <Label htmlFor="login-email">Email</Label>
                <Input id="login-email" type="email" {...loginForm.register("email")} className="bg-muted border-border" />
              </div>
              <div>
                <Label htmlFor="login-password">Password</Label>
                <Input id="login-password" type="password" {...loginForm.register("password")} className="bg-muted border-border" />
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "..." : "Sign in"}
              </Button>
              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center text-xs text-muted-foreground"><span className="bg-card px-2">or</span></div>
              </div>
              <a
                href={`${API_BASE}/api/v1/auth/google/login`}
                className="inline-flex h-8 w-full items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted hover:text-foreground"
              >
                Continue with Google
              </a>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(submitRegister)} className="space-y-4">
              <div>
                <Label htmlFor="reg-name">Full name</Label>
                <Input id="reg-name" {...registerForm.register("full_name")} className="bg-muted border-border" />
              </div>
              <div>
                <Label htmlFor="reg-org">Organization</Label>
                <Input id="reg-org" {...registerForm.register("organization_name")} className="bg-muted border-border" />
              </div>
              <div>
                <Label htmlFor="reg-email">Email</Label>
                <Input id="reg-email" type="email" {...registerForm.register("email")} className="bg-muted border-border" />
              </div>
              <div>
                <Label htmlFor="reg-password">Password</Label>
                <Input id="reg-password" type="password" {...registerForm.register("password")} className="bg-muted border-border" />
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "..." : "Create account"}
              </Button>
              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                <div className="relative flex justify-center text-xs text-muted-foreground"><span className="bg-card px-2">or</span></div>
              </div>
              <a
                href={`${API_BASE}/api/v1/auth/google/login`}
                className="inline-flex h-8 w-full items-center justify-center rounded-lg border border-border bg-background px-2.5 text-sm font-medium hover:bg-muted hover:text-foreground"
              >
                Continue with Google
              </a>
            </form>
          )}
          <button type="button" className="w-full text-sm text-muted-foreground hover:text-foreground mt-4" onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "Create an account" : "Already have an account? Sign in"}
          </button>
        </CardContent>
      </Card>
      <a href={landingUrl} className="mt-6 block text-center text-xs text-muted-foreground hover:text-foreground hover:underline">
        ← Regresar a {landingUrl.includes("localhost") || landingUrl.includes("127.0.0.1") ? "localhost:3001" : "mako.it.com"}
      </a>
    </InteractiveDotGrid>
  );
}

