"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { api, API_BASE } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { Globe2, Handshake, Truck, Wallet, ArrowUpRight, Plus, Camera, Image as ImageIcon, File, Brain, Mic, MicOff, Paperclip, ChevronDown } from "lucide-react";
import MakoOrb from "@/components/mako-orb";
import HomeGreeting from "@/components/home-greeting";
import { StatusPill } from "@/components/ui-kit";
import { useLang } from "@/components/providers/language-provider";

const schema = z.object({ objective: z.string().min(10) });
type FormValues = z.infer<typeof schema>;

export default function NewTaskPage() {
  const router = useRouter();
  const { t } = useLang();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"work" | "plan" | "chat">("work");
  const [modeOpen, setModeOpen] = useState(false);
  const [chatReply, setChatReply] = useState("");
  const [planTasks, setPlanTasks] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [attachOpen, setAttachOpen] = useState(false);
  const [thinkMore, setThinkMore] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fileModeRef = useRef<"file" | "image" | "camera">("file");
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { objective: "" } });

  const suggestions = [
    { icon: Globe2, title: t("shell.newTask.suggestion.findSuppliers.title", "Find suppliers"), text: t("shell.newTask.suggestion.findSuppliers.text", "Find and compare suppliers for a product I need to buy.") },
    { icon: Handshake, title: t("shell.newTask.suggestion.betterPrice.title", "Get a better price"), text: t("shell.newTask.suggestion.betterPrice.text", "Contact suppliers, compare offers, and negotiate better terms.") },
    { icon: Truck, title: t("shell.newTask.suggestion.planShipping.title", "Plan shipping"), text: t("shell.newTask.suggestion.planShipping.text", "Plan delivery and import requirements from start to finish.") },
    { icon: Wallet, title: t("shell.newTask.suggestion.preparePayment.title", "Prepare a payment"), text: t("shell.newTask.suggestion.preparePayment.text", "Get a USDC payment ready for my approval.") },
  ];

  const { data: operations } = useQuery({ queryKey: ["recent-operations"], queryFn: async () => (await api.get("/api/v1/operations")).data });
  const recent = Array.isArray(operations) ? operations.slice(0, 3) : [];

  async function submit(values: FormValues) {
    setLoading(true);
    setError("");
    setChatReply("");
    setPlanTasks([]);
    try {
      const objective = thinkMore ? `${values.objective}${t("shell.newTask.deepThinkSuffix", " (Think more deeply and provide a detailed plan.)")}` : values.objective;
      if (mode === "chat") {
        const { data } = await api.post("/api/v1/operations/run", { objective, mode: "chat" });
        setChatReply(data?.reply || t("shell.newTask.noReply", "No response"));
      } else if (mode === "plan") {
        const { data } = await api.post("/api/v1/operations/run", { objective, mode: "plan" });
        const tasks = Array.isArray(data?.tasks) ? data.tasks.map((task: { title?: string }) => task.title || t("shell.newTask.fallbackTaskTitle", "Task")) : [];
        setPlanTasks(tasks);
      } else {
        await api.post("/api/v1/operations/run", { objective, mode: "work" });
        router.push("/operations");
      }
    } catch (err: unknown) {
      const e = err as { response?: { data?: { detail?: string } } };
      setError(e?.response?.data?.detail || t("shell.newTask.error.startRequest", "We couldn't start the request. Please try again."));
    } finally {
      setLoading(false);
    }
  }

  function applySuggestion(text: string) {
    form.setValue("objective", text, { shouldValidate: true });
  }

  async function attachFile(file: File) {
    try {
      const content = await file.arrayBuffer();
      const base64 = btoa(String.fromCharCode(...new Uint8Array(content)));
      await api.post("/api/v1/integrations/storage/save", { filename: file.name, content_base64: base64 });
      const current = form.getValues("objective");
      form.setValue("objective", `${current}${current ? "\n" : ""}[${t("shell.newTask.attached", "Attached")}: ${file.name}]`, { shouldValidate: true });
    } catch {
      setError(t("shell.newTask.error.attachFile", "We couldn't attach the file"));
    }
  }

  function openFilePicker(mode: "file" | "image" | "camera") {
    fileModeRef.current = mode;
    const input = fileInputRef.current;
    if (!input) return;
    input.accept = mode === "file" ? "*/*" : "image/*";
    input.capture = mode === "camera" ? "environment" : "";
    input.click();
    setAttachOpen(false);
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) await attachFile(file);
    event.target.value = "";
  }

  async function toggleRecording() {
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => { if (event.data.size > 0) chunks.push(event.data); };
      recorder.onstop = async () => {
        setTranscribing(true);
        try {
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          const token = localStorage.getItem("mako_token");
          const formData = new FormData();
          formData.append("file", blob, "voice.webm");
          const response = await fetch(`${API_BASE}/api/v1/voice/transcribe`, {
            method: "POST",
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            body: formData,
          });
          const data = await response.json();
          if (data.text) {
            const current = form.getValues("objective");
            form.setValue("objective", `${current}${current ? " " : ""}${data.text}`, { shouldValidate: true });
          } else if (data.error) {
            setError(data.error);
          }
        } catch {
          setError(t("shell.newTask.error.transcribeVoice", "We couldn't transcribe the voice"));
        } finally {
          setTranscribing(false);
          stream.getTracks().forEach((track) => track.stop());
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setRecording(true);
    } catch {
      setError(t("shell.newTask.error.microphoneDenied", "Microphone access was not allowed"));
    }
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col items-center pt-10 text-center">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35 }}>
        <MakoOrb />
        <HomeGreeting />
      </motion.div>

      <form onSubmit={form.handleSubmit(submit)} className="mt-8 w-full">
        <div className="liquid-glass rounded-3xl p-4 text-left transition-shadow focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--foreground)_8%,transparent)]">
          <Label htmlFor="objective" className="sr-only">{t("shell.newTask.objectiveLabel", "What you need")}</Label>
          <Textarea
            id="objective"
            {...form.register("objective")}
            placeholder={t("shell.newTask.placeholder", "E.g.: I need 200 industrial solar panels from Asian manufacturers, at the best total cost delivered in Costa Rica.")}
            className="min-h-[150px] resize-none border-0 bg-transparent px-2 text-base shadow-none focus-visible:ring-0"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Button type="button" variant="ghost" size="sm" className="gap-2" onClick={() => setAttachOpen((v) => !v)}>
                  <Plus size={15} /> {t("shell.newTask.attach", "Attach")}
                </Button>
                <AnimatePresence>
                  {attachOpen && (
                    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} className="absolute bottom-10 left-0 z-20 w-48 rounded-xl border border-border bg-card p-1 shadow-lg">
                      <button type="button" onClick={() => openFilePicker("camera")} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"><Camera size={15} /> {t("shell.newTask.camera", "Camera")}</button>
                      <button type="button" onClick={() => openFilePicker("image")} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"><ImageIcon size={15} /> {t("shell.newTask.photos", "Photos")}</button>
                      <button type="button" onClick={() => openFilePicker("file")} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"><File size={15} /> {t("shell.newTask.files", "Files")}</button>
                      <button type="button" onClick={() => { const current = form.getValues("objective"); form.setValue("objective", `${current}${current ? "\n" : ""}${t("shell.newTask.addOns", "Add-ons")}: `, { shouldValidate: true }); setAttachOpen(false); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"><Paperclip size={15} /> {t("shell.newTask.addOns", "Add-ons")}</button>
                      <button type="button" onClick={() => { setThinkMore((v) => !v); setAttachOpen(false); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-accent"><Brain size={15} /> {t("shell.newTask.thinkMore", "Think more")} {thinkMore ? t("shell.newTask.yes", "yes") : t("shell.newTask.no", "no")}</button>
                    </motion.div>
                  )}
                </AnimatePresence>
                <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
              </div>
              {thinkMore && <span className="rounded-full border border-border px-2 py-1 text-xs text-muted-foreground">{t("shell.newTask.deepReasoning", "Deep reasoning")}</span>}
              <Button type="button" variant="ghost" size="icon" onClick={toggleRecording} disabled={transcribing} aria-label={t("shell.newTask.dictateVoice", "Dictate by voice")}>
                {recording ? <MicOff size={16} className="text-red-500" /> : <Mic size={16} />}
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setModeOpen((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium transition hover:bg-accent"
                >
                  {mode === "work" ? t("shell.newTask.mode.work", "Work") : mode === "plan" ? t("shell.newTask.mode.plan", "Plan") : t("shell.newTask.mode.chat", "Chat")}
                  <ChevronDown size={12} className={modeOpen ? "rotate-180" : ""} />
                </button>
                <AnimatePresence>
                  {modeOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-xl border border-border bg-card p-1 shadow-lg"
                    >
                      {(["work", "plan", "chat"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => { setMode(m); setModeOpen(false); }}
                          className={`flex w-full items-center rounded-lg px-3 py-2 text-xs font-medium transition ${mode === m ? "bg-foreground text-background" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
                        >
                          {m === "work" ? t("shell.newTask.mode.work", "Work") : m === "plan" ? t("shell.newTask.mode.plan", "Plan") : t("shell.newTask.mode.chat", "Chat")}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <Button type="submit" disabled={loading || transcribing} className="gap-2">
                {loading ? t("shell.newTask.working", "Working on it…") : transcribing ? t("shell.newTask.listening", "Listening…") : mode === "work" ? t("shell.newTask.start", "Start") : mode === "plan" ? t("shell.newTask.plan", "Plan") : t("shell.newTask.send", "Send")}
                <ArrowUpRight size={15} />
              </Button>
            </div>
          </div>
        </div>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        {chatReply && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-4 text-left text-sm">
            <p className="mb-1 text-xs font-medium text-muted-foreground">MAKO</p>
            <p className="whitespace-pre-wrap">{chatReply}</p>
          </div>
        )}
        {planTasks.length > 0 && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-4 text-left text-sm">
            <p className="mb-2 text-xs font-medium text-muted-foreground">{t("shell.newTask.proposedPlan", "Proposed plan")}</p>
            <ul className="space-y-1">
              {planTasks.map((t, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 text-xs text-muted-foreground">{i + 1}.</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <Button type="button" className="mt-3" onClick={() => { setMode("work"); form.handleSubmit(submit)(); }}>
              {t("shell.newTask.executePlan", "Execute plan")}
            </Button>
          </div>
        )}
      </form>

      <p className="mt-8 text-sm text-muted-foreground">{t("shell.newTask.suggestionIntro", "Not sure where to start? Try one of these.")}</p>
      <div className="mt-3 grid w-full grid-cols-1 gap-3 text-left sm:grid-cols-2 lg:grid-cols-4">
        {suggestions.map((s) => {
          const Icon = s.icon;
          return (
            <button key={s.title} type="button" onClick={() => applySuggestion(s.text)} className="liquid-glass group rounded-2xl p-4 text-left transition-all duration-200 hover:-translate-y-1 active:scale-[0.98]">
              <Icon size={18} className="mb-3 text-muted-foreground transition-transform duration-200 group-hover:scale-110 group-hover:text-foreground" />
              <div className="text-sm font-medium">{s.title}</div>
              <div className="mt-1 text-xs text-muted-foreground">{s.text}</div>
            </button>
          );
        })}
      </div>

      {recent.length > 0 && (
        <div className="mt-10 w-full text-left">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium">{t("shell.newTask.recentRequests", "Your recent requests")}</h2>
            <button type="button" onClick={() => router.push("/operations")} className="text-xs text-muted-foreground hover:text-foreground">{t("shell.newTask.viewAll", "View all")}</button>
          </div>
          <div className="space-y-2">
            {recent.map((op: { id: string; title: string; status: string }) => (
              <div key={op.id} className="liquid-glass flex items-center justify-between rounded-xl px-4 py-3 text-sm">
                <span className="truncate">{op.title}</span>
                <StatusPill status={op.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
