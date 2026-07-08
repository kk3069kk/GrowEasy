'use client';

import { useCallback } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { formatBytes } from '@/lib/csv';

interface UploadDropzoneProps {
  file: File | null;
  maxSizeMb?: number;
  onFileSelected: (file: File) => void;
  onClear: () => void;
  onError: (message: string) => void;
}

/** Drag & drop + click-to-browse CSV uploader, mirroring the GrowEasy design. */
export function UploadDropzone({
  file,
  maxSizeMb = 5,
  onFileSelected,
  onClear,
  onError,
}: UploadDropzoneProps) {
  const onDrop = useCallback(
    (accepted: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        const err = rejections[0].errors[0];
        if (err.code === 'file-too-large') {
          onError(`File is too large. Maximum size is ${maxSizeMb}MB.`);
        } else if (err.code === 'file-invalid-type') {
          onError('Only .csv files are supported.');
        } else {
          onError(err.message);
        }
        return;
      }
      if (accepted[0]) onFileSelected(accepted[0]);
    },
    [maxSizeMb, onError, onFileSelected],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: maxSizeMb * 1024 * 1024,
    accept: { 'text/csv': ['.csv'], 'application/vnd.ms-excel': ['.csv'] },
  });

  if (file) {
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-500">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6M9 15h6M9 11h2" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-slate-900 dark:text-white">{file.name}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{formatBytes(file.size)}</p>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label="Remove file"
          className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-rose-500 dark:hover:bg-slate-800"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={[
        'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition',
        isDragActive
          ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20'
          : 'border-slate-300 bg-white hover:border-brand-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800/60',
      ].join(' ')}
    >
      <input {...getInputProps()} />
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-white text-brand-600 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-brand-500">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v14M6 9l6-6 6 6M4 21h16" />
        </svg>
      </div>
      <p className="text-lg font-bold text-slate-900 dark:text-white">
        {isDragActive ? 'Drop your CSV file here' : 'Drop your CSV file here'}
      </p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">or click to browse files</p>
      <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        Supported file: .csv (max {maxSizeMb}MB)
      </span>
    </div>
  );
}
