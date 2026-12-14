import { useState } from "react";
import { KeyRound, Copy } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { Button, Card, CardContent, Input, Label } from "@/components/ui";

export function AccountAccessPage() {
  const [email, setEmail] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return <div className="mx-auto max-w-2xl space-y-5"><div><h1 className="font-display text-2xl font-bold">Account access</h1><p className="mt-1 text-sm text-muted-foreground">Issue a one-time temporary password. The user must change it at their next sign-in.</p></div><Card><CardContent className="space-y-4 p-6"><div className="space-y-2"><Label htmlFor="account-email">User email</Label><Input id="account-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></div>{error && <p className="text-sm text-red-700">{error}</p>}<Button disabled={busy || !email.trim()} onClick={async () => { setBusy(true); setError(""); setTemporaryPassword(""); try { const { data } = await apiClient.post<{ TemporaryPassword: string; UserName: string }>("/AccountAccess/temporary-password", { Email: email.trim() }); setTemporaryPassword(data.TemporaryPassword); } catch (e) { setError(e instanceof Error ? e.message : "Could not issue a temporary password."); } finally { setBusy(false); } }}>{busy ? "Issuing…" : <><KeyRound className="size-4"/>Issue temporary password</>}</Button>{temporaryPassword && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4"><p className="text-sm font-semibold">Share this once with the user</p><div className="mt-2 flex flex-wrap items-center gap-2"><code className="rounded bg-white px-3 py-2">{temporaryPassword}</code><Button size="sm" variant="outline" onClick={() => void navigator.clipboard.writeText(temporaryPassword)}><Copy className="size-4"/>Copy</Button></div><p className="mt-2 text-xs text-muted-foreground">It will no longer work after the user sets a new password.</p></div>}</CardContent></Card></div>;
}
