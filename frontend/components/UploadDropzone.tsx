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
      <div className="flex items-center gap-base rounded-xl border border-hairline bg-surface-card p-base shadow-soft">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-strong text-ink">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6M9 15h6M9 11h2" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-body text-body-strong text-ink">{file.name}</p>
          <p className="text-body-sm text-muted">{formatBytes(file.size)}</p>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label="Remove file"
          className="rounded-full p-2 text-muted transition hover:bg-canvas-soft hover:text-ink"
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
        'flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-[64px] text-center transition',
        isDragActive
          ? 'border-ink bg-canvas-soft'
          : 'border-hairline-strong bg-surface-card hover:border-ink hover:bg-canvas-soft',
      ].join(' ')}
    >
      <input {...getInputProps()} />
      <div className="mb-sm flex h-16 w-16 items-center justify-center rounded-xl border border-hairline bg-surface-card text-ink shadow-soft">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v14M6 9l6-6 6 6M4 21h16" />
        </svg>
      </div>
      <p className="font-display text-display-sm text-ink mb-1">
        {isDragActive ? 'Drop your CSV file here' : 'Drop your CSV file here'}
      </p>
      <p className="text-body-md text-muted">or click to browse files</p>
      <span className="mt-md inline-flex items-center gap-2 rounded-pill bg-surface-strong px-3 py-1 text-caption-uppercase text-ink">
        Supported file: .csv (max {maxSizeMb}MB)
      </span>
    </div>
  );
}
