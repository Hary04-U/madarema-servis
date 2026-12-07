export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL}/api${path}`,
    {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    },
  );

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error || `Požadavek selhal (${response.status}).`);
  }
  return response.json() as Promise<T>;
}
