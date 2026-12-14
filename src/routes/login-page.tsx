import { useState } from "react";
import { Navigate, Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  Alert,
  AlertDescription,
  Button,
  Input,
  Label,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

/**
 * Sign in.
 *
 * The backend returns the technician approval status on the login response, so
 * a Pending technician is allowed in but sees their portal with requests hidden —
 * rejecting them at the door would be a lie about state the client can verify.
 */
export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  if (isAuthenticated) {
    if (user?.MustChangePassword) return <Navigate to="/force-change-password" replace />;
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? "/"} replace />;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    try {
      const user = await login(email.trim(), password);
      if (user.MustChangePassword) { navigate("/force-change-password", { replace: true }); return; }
      navigate(homePathFor(user.UserRole), { replace: true });
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Sign in failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen grid-cols-[40%_60%] bg-white sm:grid-cols-[minmax(210px,0.42fr)_minmax(350px,0.58fr)] lg:grid-cols-[1.05fr_0.95fr]">
      <aside
        aria-label="About Fixora"
        className="relative flex min-h-screen flex-col overflow-hidden bg-slate-950 px-3 py-5 text-white sm:px-8 sm:py-7 lg:px-10 lg:py-8 xl:px-16"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-80"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 18%, rgba(37,99,235,.35), transparent 34%), radial-gradient(circle at 82% 78%, rgba(16,185,129,.2), transparent 32%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <Link
          to="/"
          className="relative z-10 inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-white"
          aria-label="Fixora home"
        >
          <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-950/40">
            <Wrench className="size-5 -rotate-12 text-white" />
          </span>
          <span className="hidden font-display text-xl font-extrabold tracking-tight sm:inline">
            fixora<span className="text-emerald-400">.</span>
          </span>
        </Link>

        <section className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-6 sm:py-10 lg:py-16">
          <div className="mb-7 hidden w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-xs font-semibold tracking-wide text-blue-100 sm:inline-flex">
            <Sparkles className="size-3.5 text-emerald-300" />
            HOME REPAIRS, MADE SIMPLE
          </div>

          <h1 className="font-display text-[17px] font-extrabold leading-tight tracking-tight text-white sm:text-4xl xl:text-6xl">
            <span className="sm:hidden">
              A better
              <br />
              fix starts here.
            </span>
            <span className="hidden sm:inline">
            A better fix
            <br />
            starts <span className="text-emerald-300">at home.</span>
            </span>
          </h1>
          <p className="mt-6 hidden max-w-lg text-base leading-7 text-slate-300 sm:block xl:text-lg">
            Find the right help for the jobs around your home, then keep every
            booking in one easy place.
          </p>

          <div className="mt-10 hidden gap-3 sm:grid sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-200">
                <ShieldCheck className="size-5" />
              </span>
              <span className="text-sm font-medium text-slate-100">
                Trusted repair professionals
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-200">
                <Check className="size-5" />
              </span>
              <span className="text-sm font-medium text-slate-100">
                Simple booking and updates
              </span>
            </div>
          </div>

          <div className="mt-12 hidden items-center gap-3 text-sm text-slate-400 sm:flex">
            <span className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06]">
              <Wrench className="size-4 text-emerald-300" />
            </span>
            From quick fixes to bigger jobs, get started with Fixora.
          </div>
        </section>

        <p className="relative z-10 hidden text-xs text-slate-500 sm:block">
          © {new Date().getFullYear()} Fixora. Here to help you feel at home.
        </p>
      </aside>

      <section className="flex min-h-screen items-center justify-center px-3 py-8 sm:px-8 lg:px-12 xl:px-20">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2.5 rounded-lg text-slate-900 focus-visible:outline-blue-600 sm:hidden"
            aria-label="Fixora home"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-blue-700 text-white">
              <Wrench className="size-5 -rotate-12" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight">
              fixora<span className="text-emerald-500">.</span>
            </span>
          </Link>

          <div className="mb-8">
            <div className="mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
              <LockKeyhole className="size-5" />
            </div>
            <p className="mb-2 text-sm font-semibold text-blue-700">
              YOUR FIXORA ACCOUNT
            </p>
            <h2 className="font-display text-xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Welcome back
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Sign in to manage your bookings and get things fixed.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-slate-700">
                Email address
              </Label>
              <div className="relative">
                <Mail
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400"
                />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-11 pr-4 text-sm transition-all focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-blue-600/10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label
                  htmlFor="password"
                  className="text-sm font-semibold text-slate-700"
                >
                  Password
                </Label>
              </div>
              <div className="relative">
                <LockKeyhole
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400"
                />
                <Input
                  id="password"
                  type={isPasswordVisible ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 rounded-xl border-slate-200 bg-slate-50 pl-11 pr-12 text-sm transition-all focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-blue-600/10"
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible((visible) => !visible)}
                  aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                  aria-pressed={isPasswordVisible}
                  className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-blue-600"
                >
                  {isPasswordVisible ? (
                    <EyeOff aria-hidden="true" className="size-[18px]" />
                  ) : (
                    <Eye aria-hidden="true" className="size-[18px]" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="group mt-2 h-12 w-full rounded-xl text-sm shadow-lg shadow-blue-700/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-700/25"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in to Fixora
                  <ArrowRight
                    aria-hidden="true"
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </Button>
          </form>

          <div className="mt-4 text-right"><Link to="/forgot-password" className="text-sm font-medium text-blue-700 hover:underline">Forgot password?</Link></div>

          <div className="my-7 flex items-center gap-4">
            <span className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">NEW TO FIXORA?</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>

          <Link
            to="/signup"
            className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-all hover:border-blue-200 hover:bg-blue-50/60 hover:text-blue-800 focus-visible:outline-blue-600"
          >
            Create an account
          </Link>

          <p className="mt-8 text-center text-xs leading-5 text-slate-500">
            <ShieldCheck
              aria-hidden="true"
              className="mr-1 inline size-3.5 align-[-2px] text-emerald-600"
            />
            Your account is protected. Technicians need super admin approval before accepting
            job requests.
          </p>
        </div>
      </section>
    </main>
  );
}

/** Landing target per role. */
export function homePathFor(role: number): string {
  switch (role) {
    case 1:
      return "/admin";
    case 2:
      return "/technician";
    case 4:
      return "/manager";
    default:
      return "/customer";
  }
}
