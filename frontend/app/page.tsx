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
import { ThemeToggle } from '@/components/ThemeToggle';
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
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Header */}
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">GrowEasy</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">AI CSV Importer</p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      {/* Title + stepper */}
      <section className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Import Leads via CSV
        </h2>
        <p className="mt-1 max-w-2xl text-slate-500 dark:text-slate-400">
          Upload a CSV from any source — the AI intelligently maps its columns into
          GrowEasy CRM format, no matter how it&apos;s structured.
        </p>
        <div className="mt-6">
          <Stepper current={step} />
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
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
        <section className="space-y-6 animate-fade-in">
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
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-8 py-3 font-semibold text-white shadow-sm transition hover:bg-accent-600 disabled:cursor-not-allowed disabled:opacity-60"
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
        <section className="animate-fade-in rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-5 flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-500">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8" />
            </svg>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            AI is mapping your leads…
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Records are processed in batches and validated against the GrowEasy CRM schema.
          </p>
          <div className="mx-auto mt-6 max-w-md">
            <ProgressBar />
          </div>
          <button
            type="button"
            onClick={reset}
            className="mt-6 text-sm font-medium text-slate-500 underline-offset-4 hover:underline dark:text-slate-400"
          >
            Cancel
          </button>
        </section>
      )}

      {/* Step 4 — Results */}
      {step === 4 && result && (
        <section className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard label="Total rows" value={result.totalRows} tone="neutral" />
            <StatCard label="Imported" value={result.totalImported} tone="success" />
            <StatCard label="Skipped" value={result.totalSkipped} tone="warning" />
            <StatCard label="AI batches" value={result.batches} tone="brand" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {result.aiUsed
                ? result.aiFallbackBatches > 0
                  ? `Mapped with Gemini AI (${result.aiFallbackBatches} batch${result.aiFallbackBatches === 1 ? '' : 'es'} used the heuristic fallback).`
                  : 'Mapped with Gemini AI.'
                : 'Mapped with the built-in heuristic mapper (no AI key configured).'}
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => downloadRecordsCsv(result.records, `groweasy-${result.fileName}`)}
                disabled={result.records.length === 0}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                Download CSV
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Import another
              </button>
            </div>
          </div>

          <ResultTable records={result.records} />
          <SkippedTable skipped={result.skipped} />
        </section>
      )}

      <footer className="mt-12 border-t border-slate-200 pt-6 text-center text-xs text-slate-400 dark:border-slate-800">
        GrowEasy AI CSV Importer · Built with Next.js, Express &amp; Gemini
      </footer>
    </main>
  );
}
