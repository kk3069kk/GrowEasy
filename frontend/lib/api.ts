import type { ImportResponse } from './types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? 'http://localhost:4000';

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Upload a CSV file to the backend import endpoint and return structured CRM results. */
export async function importCsv(file: File, signal?: AbortSignal): Promise<ImportResponse> {
  const form = new FormData();
  form.append('file', file);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/import`, {
      method: 'POST',
      body: form,
      signal,
    });
  } catch {
    throw new ApiError('Could not reach the server. Is the backend running?', 0);
  }

  if (!response.ok) {
    let message = `Import failed (${response.status}).`;
    try {
      const body = await response.json();
      if (body?.error?.message) message = body.error.message;
    } catch {
      /* ignore body parse errors */
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as ImportResponse;
}

export { API_BASE_URL };
