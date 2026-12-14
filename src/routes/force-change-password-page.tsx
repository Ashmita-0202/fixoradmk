import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";
import { Button, Card, CardContent, Input, Label } from "@/components/ui";

export function ForceChangePasswordPage() {
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5"><Card className="w-full max-w-md"><CardContent className="space-y-4 p-7"><h1 className="font-display text-2xl font-bold">Set a new password</h1><p className="text-sm text-muted-foreground">Your temporary password has been used. Choose a new password to continue.</p><div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>{error && <p className="text-sm text-red-700">{error}</p>}<Button className="w-full" disabled={busy || password.length < 8 || password !== confirm} onClick={async () => { if (!user) return; setBusy(true); setError(""); try { await apiClient.post("/User/force-change-password", { NewPassword: password }); logout(); const next = await login(user.Email, password); navigate(homePath(next.UserRole), { replace: true }); } catch (e) { setError(e instanceof Error ? e.message : "Could not change password."); } finally { setBusy(false); } }}>{busy ? "Updating…" : "Change password"}</Button></CardContent></Card></main>;
}

function homePath(role: number) { return role === 1 ? "/admin" : role === 2 ? "/technician" : role === 4 ? "/manager" : "/customer"; }
