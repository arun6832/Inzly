"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { getSectionLabel, intelligenceSectionFields, type IntelligenceAnalysis, type IntelligenceSectionKey } from "@/lib/intelligence";
import Link from "next/link";

const examplePrompts = [
  "A tool that helps first-time founders turn customer interviews into action plans without spreadsheet chaos.",
  "A local logistics platform that helps small retailers coordinate deliveries from suppliers during peak demand periods.",
  "A student-focused app that turns fragmented course notes into personalized revision plans and reminders.",
];

function renderValue(section: IntelligenceSectionKey, value: unknown) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.join("\n• ");
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value, null, 2);
  }
  return "";
}

export default function IntelligencePage() {
  const { user } = useAuth();
  const [ideaText, setIdeaText] = useState("");
  const [analysis, setAnalysis] = useState<IntelligenceAnalysis | null>(null);
  const [savedAnalyses, setSavedAnalyses] = useState<Array<{ id: string; title: string; ideaText: string; updatedAt: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingSaved, setFetchingSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const currentTitle = useMemo(() => {
    const value = analysis ? Object.values(analysis)[0] : "";
    return typeof value === "string" && value.length > 0 ? value.slice(0, 60) : "Untitled strategy";
  }, [analysis]);

  const loadSavedAnalyses = useCallback(async () => {
    if (!user) return;
    setFetchingSaved(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/intelligence", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => null);
        const message = [payload?.error, payload?.detail].filter(Boolean).join(": ");
        throw new Error(message || "Unable to load saved analyses.");
      }

      const result = await res.json();
      setSavedAnalyses(result.analyses ?? []);
    } catch (err) {
      console.error(err);
    } finally {
      setFetchingSaved(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      void loadSavedAnalyses();
    }
  }, [loadSavedAnalyses, user]);

  const updateAnalysisField = (field: IntelligenceSectionKey, value: unknown) => {
    setAnalysis((prev) => prev ? { ...prev, [field]: value } : prev);
  };

  const handleGenerate = async () => {
    if (!user || !ideaText.trim()) {
      setError("Enter an idea or problem before generating an analysis.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/intelligence/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ideaText }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "The analysis could not be generated.");
      }

      setAnalysis(payload.analysis);
      setSelectedId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while generating the analysis.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user || !analysis) {
      setError("Generate an analysis before saving it.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id: selectedId ?? undefined,
          ideaText,
          title: currentTitle,
          analysis,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Could not save the analysis.");
      }

      setSelectedId(payload.id ?? selectedId);
      await loadSavedAnalyses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the analysis.");
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateSection = async (section: IntelligenceSectionKey) => {
    if (!user || !analysis) {
      setError("Generate a current analysis before regenerating a section.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/intelligence/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ideaText,
          mode: "section",
          section,
          currentAnalysis: analysis,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "The section could not be regenerated.");
      }

      setAnalysis(payload.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The section could not be regenerated.");
    } finally {
      setLoading(false);
    }
  };

  const loadSavedAnalysis = async (analysisId: string) => {
    if (!user) return;
    const token = await user.getIdToken();
    const response = await fetch(`/api/intelligence/${analysisId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || "Could not load saved analysis.");
    }

    setSelectedId(analysisId);
    setIdeaText(payload.analysis.ideaText);
    setAnalysis(payload.analysis.analysis);
  };

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-lg w-full rounded-[32px] border border-white/10 bg-[#09090d] p-8 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400">Inzly Intelligence</p>
          <h1 className="mt-6 text-3xl font-light text-white">Sign in to generate and save AI co-founder analysis.</h1>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/login">
              <Button className="bg-white text-black hover:bg-zinc-200">Log in</Button>
            </Link>
            <Link href="/signup">
              <Button variant="ghost" className="text-zinc-300">Create account</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] px-4 py-8 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.45em] text-indigo-400">Inzly Intelligence</p>
            <h1 className="mt-3 text-3xl font-light tracking-tight text-white">AI co-founder analysis studio</h1>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving || !analysis} className="bg-white text-black hover:bg-zinc-200">
              {saving ? "Saving..." : "Save analysis"}
            </Button>
            <Button onClick={handleGenerate} disabled={loading || !ideaText.trim()} className="bg-indigo-500 hover:bg-indigo-400">
              {loading ? "Generating..." : "Generate analysis"}
            </Button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-300">{error}</div>
        )}

        <div className="grid gap-8 lg:grid-cols-[420px_minmax(0,1fr)]">
          <aside className="space-y-6">
            <div className="rounded-[28px] border border-white/10 bg-[#0b0b11] p-5">
              <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.35em] text-zinc-500">Idea or problem</label>
              <textarea
                value={ideaText}
                onChange={(event) => setIdeaText(event.target.value)}
                placeholder="Describe the product, customer pain point, or startup initiative you want to validate."
                className="min-h-[220px] w-full resize-y rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-zinc-100 outline-none ring-0 placeholder:text-zinc-500 focus:border-indigo-500/40"
              />
              <div className="mt-4 space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Example prompts</p>
                <div className="space-y-2">
                  {examplePrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setIdeaText(prompt)}
                      className="block w-full rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-left text-xs text-zinc-300 hover:border-indigo-500/40 hover:text-white"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-[#0b0b11] p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-zinc-500">Saved analyses</p>
                <button type="button" onClick={() => void loadSavedAnalyses()} className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">
                  Refresh
                </button>
              </div>
              {fetchingSaved ? (
                <p className="text-sm text-zinc-400">Loading saved analyses...</p>
              ) : savedAnalyses.length === 0 ? (
                <p className="text-sm text-zinc-500">No saved analyses yet.</p>
              ) : (
                <div className="space-y-2">
                  {savedAnalyses.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        void loadSavedAnalysis(item.id).catch((err) => setError(err instanceof Error ? err.message : "Could not open analysis."));
                      }}
                      className={`w-full rounded-2xl border px-3 py-3 text-left transition ${selectedId === item.id ? "border-indigo-500/50 bg-indigo-500/5" : "border-white/10 bg-white/[0.02]"}`}
                    >
                      <div className="text-sm font-semibold text-white">{item.title || "Untitled analysis"}</div>
                      <div className="mt-1 text-[10px] uppercase tracking-[0.25em] text-zinc-500">{new Date(item.updatedAt).toLocaleDateString()}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </aside>

          <main className="space-y-6">
            {analysis ? (
              <>
                <div className="rounded-[28px] border border-white/10 bg-[#0b0b11] p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.35em] text-indigo-400">Current analysis</p>
                      <h2 className="mt-2 text-xl font-semibold text-white">{currentTitle}</h2>
                    </div>
                    <Button variant="ghost" onClick={() => setAnalysis(null)} className="text-zinc-300">Clear</Button>
                  </div>
                </div>

                {intelligenceSectionFields.map((section) => {
                  const value = analysis[section as keyof IntelligenceAnalysis];
                  const sectionLabel = getSectionLabel(section);

                  return (
                    <div key={section} className="rounded-[28px] border border-white/10 bg-[#0b0b11] p-5">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-bold tracking-[0.14em] text-zinc-300 uppercase">{sectionLabel}</h3>
                        <button
                          type="button"
                          onClick={() => void handleRegenerateSection(section)}
                          className="text-[10px] font-black uppercase tracking-[0.25em] text-indigo-300"
                        >
                          Regenerate
                        </button>
                      </div>

                      <textarea
                        value={renderValue(section, value)}
                        onChange={(event) => updateAnalysisField(section, event.target.value)}
                        className="min-h-[100px] w-full rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm text-zinc-100 outline-none focus:border-indigo-500/40"
                      />
                    </div>
                  );
                })}
              </>
            ) : (
              <div className="rounded-[28px] border border-dashed border-white/15 bg-[#0b0b11] p-8 text-center text-zinc-400">
                Generate an idea analysis to unlock the co-founder strategy review, assumptions, experiments, and roadmap.
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
