'use client';

import { useCallback, useRef, useState } from 'react';
import { ApiError, importCsv } from '@/lib/api';
import { CsvError, parseCsvPreview } from '@/lib/csv';
import { downloadRecordsCsv } from '@/lib/export';
import type { CsvPreview, ImportResponse } from '@/lib/types';
import { PreviewTable } from '@/components/PreviewTable';
import { ProgressBar } from '@/components/ProgressBar';
import { ResultTable } from '@/components/ResultTable';
import { SkippedTable } from '@/components/SkippedTable';
import { StatCard } from '@/components/StatCard';
import { Stepper, type Step } from '@/components/Stepper';
import { UploadDropzone } from '@/components/UploadDropzone';

const MAX_MB = 5;

export default function HomePage() {
  const [step, setStep] = useState<Step>(1);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<CsvPreview | null>(null);
  const [result, setResult] = useState<ImportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setStep(1);
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setBusy(false);
  }, []);

  const handleFileSelected = useCallback(async (selected: File) => {
    setError(null);
    setBusy(true);
    setFile(selected);
    try {
      const parsed = await parseCsvPreview(selected);
      setPreview(parsed);
      setStep(2);
    } catch (err) {
      setFile(null);
      setError(err instanceof CsvError ? err.message : 'Could not read the CSV file.');
    } finally {
      setBusy(false);
    }
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!file) return;
    setError(null);
    setBusy(true);
    setStep(3);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const data = await importCsv(file, controller.signal);
      setResult(data);
      setStep(4);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(
        err instanceof ApiError ? err.message : 'Something went wrong during import.',
      );
      setStep(2);
    } finally {
      setBusy(false);
    }
  }, [file]);

  return (
    <div className="min-h-screen w-full relative">
      {/* Atmospheric Gradient Orbs */}
      <div className="atmospheric-orb bg-gradient-mint w-[600px] h-[600px] top-[-200px] left-[-200px]"></div>
      <div className="atmospheric-orb bg-gradient-peach w-[500px] h-[500px] top-[10%] right-[-100px]"></div>

      {/* Top Nav */}
      <header className="h-[64px] flex items-center justify-between px-md max-w-[1200px] mx-auto z-10 relative">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-on-primary">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </div>
          <div>
            <h1 className="font-body text-body-strong font-semibold tracking-tight">GrowEasy</h1>
          </div>
        </div>
        <nav className="hidden sm:flex gap-6 items-center">
          <a href="#" className="text-nav-link text-body hover:text-ink transition-colors">Documentation</a>
          <a href="#" className="text-nav-link text-body hover:text-ink transition-colors">Pricing</a>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1200px] px-md py-section relative z-10">
        
        {/* Title + stepper */}
        <section className="mb-section text-center flex flex-col items-center">
          <h2 className="font-display text-display-mega text-ink mb-6 max-w-4xl">
            Import Leads via CSV
          </h2>
          <p className="text-body-md text-muted max-w-2xl mx-auto mb-12">
            Upload a CSV from any source — the AI intelligently maps its columns into
            GrowEasy CRM format, no matter how it&apos;s structured.
          </p>
          <div className="w-full max-w-3xl">
            <Stepper current={step} />
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="mb-lg flex items-start gap-3 rounded-xl border border-semantic-error/30 bg-semantic-error/10 px-lg py-md text-body-sm text-semantic-error max-w-3xl mx-auto"
          >
            <svg className="mt-0.5 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Step 1 & 2 — Upload + Preview */}
        {(step === 1 || step === 2) && (
          <section className="space-y-xl animate-fade-in max-w-4xl mx-auto">
            <UploadDropzone
              file={file}
              maxSizeMb={MAX_MB}
              onFileSelected={handleFileSelected}
              onClear={reset}
              onError={setError}
            />

            {busy && !preview && (
              <ProgressBar label="Reading CSV…" />
            )}

            {step === 2 && preview && (
              <>
                <PreviewTable preview={preview} />
                <div className="flex flex-col gap-sm sm:flex-row sm:justify-end mt-lg">
                  <button
                    type="button"
                    onClick={reset}
                    className="h-[40px] px-[20px] rounded-pill border border-hairline-strong bg-transparent text-ink text-button hover:bg-canvas-soft transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={busy}
                    className="h-[40px] px-[20px] rounded-pill bg-primary text-on-primary text-button hover:bg-primary-active transition-colors disabled:cursor-not-allowed disabled:opacity-60 shadow-soft"
                  >
                    Confirm &amp; Import with AI
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        {/* Step 3 — Processing */}
        {step === 3 && (
          <section className="animate-fade-in rounded-xl border border-hairline bg-surface-card p-xl text-center shadow-soft max-w-3xl mx-auto">
            <div className="mx-auto mb-md flex h-[48px] w-[48px] animate-pulse items-center justify-center rounded-full bg-canvas-soft text-ink">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
              </svg>
            </div>
            <h3 className="font-display text-display-sm text-ink">
              AI is mapping your leads…
            </h3>
            <p className="mt-xs text-body-sm text-muted">
              Records are processed in batches and validated against the GrowEasy CRM schema.
            </p>
            <div className="mx-auto mt-lg max-w-md">
              <ProgressBar />
            </div>
            <button
              type="button"
              onClick={reset}
              className="mt-lg text-body-sm text-muted hover:text-ink transition-colors"
            >
              Cancel
            </button>
          </section>
        )}

        {/* Step 4 — Results */}
        {step === 4 && result && (
          <section className="space-y-xl animate-fade-in">
            <div className="grid grid-cols-2 gap-md lg:grid-cols-4">
              <StatCard label="Total rows" value={result.totalRows} tone="neutral" />
              <StatCard label="Imported" value={result.totalImported} tone="success" />
              <StatCard label="Skipped" value={result.totalSkipped} tone="warning" />
              <StatCard label="AI batches" value={result.batches} tone="brand" />
            </div>

            <div className="flex flex-col gap-md sm:flex-row sm:items-center sm:justify-between">
              <p className="text-body-sm text-muted">
                {result.aiUsed
                  ? result.aiFallbackBatches > 0
                    ? `Mapped with Gemini AI (${result.aiFallbackBatches} batch${result.aiFallbackBatches === 1 ? '' : 'es'} used the heuristic fallback).`
                    : 'Mapped with Gemini AI.'
                  : 'Mapped with the built-in heuristic mapper (no AI key configured).'}
              </p>
              <div className="flex gap-sm">
                <button
                  type="button"
                  onClick={() => downloadRecordsCsv(result.records, `groweasy-${result.fileName}`)}
                  disabled={result.records.length === 0}
                  className="h-[40px] px-[20px] rounded-pill border border-hairline-strong bg-transparent text-ink text-button hover:bg-canvas-soft transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Download CSV
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="h-[40px] px-[20px] rounded-pill bg-primary text-on-primary text-button hover:bg-primary-active transition-colors shadow-soft flex items-center gap-2"
                >
                  Import another
                </button>
              </div>
            </div>

            <ResultTable records={result.records} />
            <SkippedTable skipped={result.skipped} />
          </section>
        )}
      </main>

      <footer className="mt-section border-t border-hairline py-[64px] text-center text-body-sm text-muted bg-canvas">
        GrowEasy AI CSV Importer · Built with Next.js, Express &amp; Gemini
      </footer>
    </div>
  );
}
