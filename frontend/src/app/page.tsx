"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, setToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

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

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: "demo@mako.ai", password: "pass1234" } });
  const registerForm = useForm<RegisterForm>({ resolver: zodResolver(registerSchema), defaultValues: { email: "demo@mako.ai", password: "pass1234", full_name: "Demo User", organization_name: "Demo Org" } });

  useEffect(() => {
    if (localStorage.getItem("mako_token")) router.replace("/new-task");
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

  async function submitGoogle(credential?: string) {
    if (!credential) return;
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/api/v1/auth/google", { credential });
      setToken(data.access_token);
      router.replace("/new-task");
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(e?.response?.data?.detail || "Google sign-in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md bg-card border-border">
        <CardHeader className="flex flex-col items-center gap-3">
          <Image src="/assets/mako-logo.png" alt="MAKO" width={48} height={48} />
          <CardTitle className="text-2xl">MAKO</CardTitle>
          <p className="text-sm text-muted-foreground">The Autonomous Commerce & Supply Chain Platform</p>
        </CardHeader>
        <CardContent>
          {GOOGLE_CLIENT_ID && (
            <div className="mb-4">
              <div className="flex justify-center">
                <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
                  <GoogleLogin onSuccess={(r) => submitGoogle(r.credential)} onError={() => setError("Google sign-in failed")} theme="filled_black" shape="rectangular" text="continue_with" />
                </GoogleOAuthProvider>
              </div>
              <div className="flex items-center gap-3 my-4 text-xs text-muted-foreground">
                <div className="h-px flex-1 bg-border" />or<div className="h-px flex-1 bg-border" />
              </div>
            </div>
          )}
          {mode === "login" ? (
            <form onSubmit={loginForm.handleSubmit(submitLogin)} className="space-y-4">
              <div>
                <Label>Email</Label>
                <Input type="email" {...loginForm.register("email")} className="bg-muted border-border" />
              </div>
              <div>
                <Label>Password</Label>
                <Input type="password" {...loginForm.register("password")} className="bg-muted border-border" />
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "..." : "Sign in"}
              </Button>
            </form>
          ) : (
            <form onSubmit={registerForm.handleSubmit(submitRegister)} className="space-y-4">
              <div>
                <Label>Full name</Label>
                <Input {...registerForm.register("full_name")} className="bg-muted border-border" />
              </div>
              <div>
                <Label>Organization</Label>
                <Input {...registerForm.register("organization_name")} className="bg-muted border-border" />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" {...registerForm.register("email")} className="bg-muted border-border" />
              </div>
              <div>
                <Label>Password</Label>
                <Input type="password" {...registerForm.register("password")} className="bg-muted border-border" />
              </div>
              {error && <p className="text-destructive text-sm">{error}</p>}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "..." : "Create account"}
              </Button>
            </form>
          )}
          <button type="button" className="w-full text-sm text-muted-foreground hover:text-foreground mt-4" onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "Create an account" : "Already have an account? Sign in"}
          </button>
        </CardContent>
      </Card>
    </div>
  );
}

