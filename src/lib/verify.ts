import { PUBLIC_API_BASE } from "./env";

export interface VerifyResult {
  found: boolean;
  reference?: string;
  status?: string;
  departure?: string;
  issued?: string;
}

export type VerifyState =
  | { status: "not-configured" }
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; data: VerifyResult };

export async function verifyReference(ref: string): Promise<VerifyResult> {
  const res = await fetch(`${PUBLIC_API_BASE}/api/public/verify/${encodeURIComponent(ref)}`);
  if (!res.ok) throw new Error(`verify ${res.status}`);
  return (await res.json()) as VerifyResult;
}
