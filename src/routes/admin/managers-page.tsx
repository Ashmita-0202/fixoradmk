import { useState } from "react";
import { toast } from "sonner";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from "@/components/ui";
import { ErrorState } from "@/components/feedback";
import { useMutation } from "@/hooks/useApiData";
import { apiClient } from "@/lib/api-client";

type ManagerDraft = { FirstName: string; LastName: string; Address: string; Phone: string; Email: string; Password: string };
const blank: ManagerDraft = { FirstName: "", LastName: "", Address: "", Phone: "", Email: "", Password: "" };

export function AdminManagersPage() {
  const [form, setForm] = useState(blank);
  const create = useMutation(async () => {
    const { data } = await apiClient.post("/Admin/managers", form);
    return data;
  });
  const field = (key: keyof ManagerDraft, label: string, type = "text") => <div className="space-y-1.5" key={key}><Label htmlFor={key}>{label}</Label><Input id={key} type={type} required minLength={key === "Password" ? 8 : undefined} autoComplete={key === "Password" ? "new-password" : undefined} value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></div>;
  return <div className="mx-auto max-w-3xl space-y-6"><div><h1 className="font-display text-2xl font-bold">Manager accounts</h1><p className="mt-1 text-sm text-muted-foreground">Create an operations manager. This page and its API are restricted to the super admin.</p></div><Card><CardHeader><CardTitle>Add a manager</CardTitle><CardDescription>Managers can review bookings and assign approved technicians. They cannot approve technicians or manage service categories.</CardDescription></CardHeader><CardContent className="space-y-5"><div className="grid gap-4 sm:grid-cols-2">{field("FirstName", "First name")}{field("LastName", "Last name")}{field("Email", "Email", "email")}{field("Phone", "Phone")}{field("Address", "Address")}{field("Password", "Temporary password", "password")}</div>{create.error && <ErrorState message={create.error} onRetry={() => create.reset()} />}<Button disabled={create.isPending} onClick={async () => { const result = await create.mutate(); if (result) { toast.success("Manager account created"); setForm(blank); } }}>{create.isPending ? "Creating…" : "Create manager"}</Button></CardContent></Card></div>;
}
