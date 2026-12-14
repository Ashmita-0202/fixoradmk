import { Link } from "react-router-dom";
import { ArrowLeft, KeyRound } from "lucide-react";
import { Button, Card, CardContent } from "@/components/ui";

export function ForgotPasswordPage() {
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-5"><Card className="w-full max-w-md"><CardContent className="space-y-4 p-7"><KeyRound className="size-9 text-blue-700"/><h1 className="font-display text-2xl font-bold">Forgot your password?</h1><p className="text-sm leading-6 text-muted-foreground">For account security, contact your manager and ask them to issue a temporary password. You will be asked to choose a new password immediately after signing in.</p><Button asChild><Link to="/login"><ArrowLeft className="size-4"/>Back to sign in</Link></Button></CardContent></Card></main>;
}
