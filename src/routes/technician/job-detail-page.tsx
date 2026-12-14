import { useCallback, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarClock, CheckCircle2, MapPin, PlayCircle, User } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { BookingStatusBadge } from "@/components/status-badge";
import { ErrorState } from "@/components/feedback";
import { useApiData, useMutation } from "@/hooks/useApiData";
import { collectCash, createQuotation, getQuotation } from "@/services/payments.service";
import { getBooking, holdJob, resumeJob, updateJobStatus } from "@/services/bookings.service";
import { formatCurrency, formatDateTime, formatSchedule } from "@/lib/format";
import type { Booking, CreateQuotationRequest, RepairQuotation } from "@/types/api";
import { BookingStatus } from "@/types/enums";

/**
 * Job detail.
 *
 * GET /Booking/{id} is ownership-checked server-side, so this screen only works
 * for the assigned technician (or admin) — an unassigned job request has to be
 * accepted from the requests list first.
 */
export function TechnicianJobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as { booking?: Booking; openCloseout?: boolean } | null;
  const fallbackBooking = routeState?.booking;
  const [showCloseout, setShowCloseout] = useState(Boolean(routeState?.openCloseout));
  const [description, setDescription] = useState("");
  const [amountCollected, setAmountCollected] = useState("");
  const [signature, setSignature] = useState("");
  const [holdReason, setHoldReason] = useState("PartsPending");
  const [holdDetails, setHoldDetails] = useState("");

  const loader = useCallback(() => {
    if (!id) throw new Error("Missing booking id.");
    return getBooking(id);
  }, [id]);

  const { data: loadedBooking, isLoading, error, refetch, setData } = useApiData<Booking>(loader, [id]);
  const data = loadedBooking ?? fallbackBooking ?? null;
  const quotationLoader = useCallback(() => {
    if (!id) throw new Error("Missing booking id.");
    return getQuotation(id);
  }, [id]);
  const quotation = useApiData<RepairQuotation | null>(quotationLoader, [id], {
    enabled: Boolean(id),
  });

  const advance = useMutation(async (next: BookingStatus) => {
    if (!id) return null;
    const updated = await updateJobStatus(id, next);
    setData(updated);
    return updated;
  });
  const closeCall = useMutation(async (payload: { Description: string; AmountCollected: number | null; CustomerSignature: string }) => {
    if (!id) return null;
    const updated = await updateJobStatus(id, BookingStatus.Completed, payload);
    setData(updated);
    return updated;
  });
  const collectVisitCash = useMutation(async () => {
    if (!data?.VisitPaymentId) return null;
    return collectCash(data.VisitPaymentId);
  });
  const collectBalanceCash = useMutation(async () => {
    if (!data?.BalancePaymentId) return null;
    return collectCash(data.BalancePaymentId);
  });

  if (error && !fallbackBooking) {
    return (
      <div className="space-y-4">
        <BackButton onClick={() => navigate(-1)} />
        <ErrorState message={error} onRetry={() => void refetch()} />
      </div>
    );
  }

  if ((isLoading && !data) || !data) {
    return (
      <div className="space-y-4">
        <BackButton onClick={() => navigate(-1)} />
        <Card>
          <CardContent className="space-y-3 p-5">
            <Skeleton className="h-6 w-52" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      </div>
    );
  }

  const nextStatus =
    data.Status === BookingStatus.Scheduled
      ? BookingStatus.InProgress
        : null;

  return (
    <div className="space-y-6">
      <BackButton onClick={() => navigate(-1)} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
              {data.ServiceName}
            </h1>
            <BookingStatusBadge status={data.Status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Booked {formatDateTime(data.CreatedAt)}
          </p>
        </div>

        <p className="font-display text-2xl font-extrabold text-foreground">
          {formatCurrency(data.Amount)}
        </p>
      </div>

      {advance.error && <ErrorState message={advance.error} onRetry={() => advance.reset()} />}
      {closeCall.error && <ErrorState message={closeCall.error} onRetry={() => closeCall.reset()} />}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Job details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <DetailRow icon={<CalendarClock className="size-4" />} label="Scheduled">
              {formatSchedule(data.ScheduledDate, data.ScheduledTime)}
            </DetailRow>
            <DetailRow icon={<MapPin className="size-4" />} label="Address">
              {data.Address}
            </DetailRow>
            <DetailRow icon={<User className="size-4" />} label="Customer">
              {data.CustomerName}
            </DetailRow>
            {data.CompletedAt && (
              <DetailRow icon={<CheckCircle2 className="size-4" />} label="Completed">
                {formatDateTime(data.CompletedAt)}
              </DetailRow>
            )}
            {data.Notes && (
              <div className="rounded-lg bg-slate-50 p-3 text-slate-700">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Customer notes
                </p>
                {data.Notes}
              </div>
            )}
            {data.Status === BookingStatus.OnHold && <div className="rounded-lg bg-amber-50 p-3 text-amber-900"><strong>Pending: {data.HoldReason === "SeniorVisit" ? "Senior visit" : data.HoldReason === "PartsPending" ? "Parts pending" : data.HoldReason}</strong>{data.HoldDetails && <p className="mt-1">{data.HoldDetails}</p>}</div>}
            {data.Status === BookingStatus.Completed && <div className="space-y-2 rounded-lg bg-emerald-50 p-3"><strong>Completion</strong><p>{data.CompletionDescription}</p>{data.AmountCollected != null && <p>Collected: {formatCurrency(data.AmountCollected)}</p>}{data.CustomerSignature && <img className="max-h-24 rounded border bg-white" src={data.CustomerSignature} alt="Customer signature" />}</div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <DetailRow icon={<User className="size-4" />} label="Assigned technician">
              {data.TechnicianName ?? "Unassigned"}
            </DetailRow>

            {data.VisitPaymentStatus === "PendingCollection" && data.VisitPaymentId && (
              <Button
                className="w-full"
                disabled={collectVisitCash.isPending}
                onClick={async () => {
                  const payment = await collectVisitCash.mutate();
                  if (payment) {
                    toast.success("Visit fee recorded");
                    await refetch();
                  }
                }}
              >
                {collectVisitCash.isPending ? "Recording…" : `Record cash visit fee · ${formatCurrency(data.VisitingFee ?? data.Amount)}`}
              </Button>
            )}

            {data.BalancePaymentStatus === "PendingCollection" && data.BalancePaymentId && (
              <Button
                className="w-full"
                disabled={collectBalanceCash.isPending}
                onClick={async () => {
                  const payment = await collectBalanceCash.mutate();
                  if (payment) {
                    toast.success("Cash balance recorded");
                    await refetch();
                  }
                }}
              >
                {collectBalanceCash.isPending ? "Recording…" : "Record cash balance"}
              </Button>
            )}

            {data.Status === BookingStatus.OnHold && <Button className="w-full" variant="outline" onClick={async () => { if (!id) return; const updated = await resumeJob(id); setData(updated); toast.success("Job resumed"); }}>Resume job</Button>}

            {data.Status === BookingStatus.InProgress && <div className="space-y-3 rounded-xl border p-3"><p className="font-semibold">Mark job as pending</p><select className="h-10 w-full rounded-md border bg-background px-3" value={holdReason} onChange={(e) => setHoldReason(e.target.value)}><option value="PartsPending">Parts pending</option><option value="SeniorVisit">Senior visit required</option><option value="CustomerFollowUp">Customer follow-up</option><option value="Other">Other</option></select><Input placeholder="Details (optional)" value={holdDetails} onChange={(e) => setHoldDetails(e.target.value)} /><Button variant="outline" className="w-full" onClick={async () => { if (!id) return; const updated = await holdJob(id, holdReason, holdDetails); setData(updated); toast.success("Job marked pending"); }}>Set pending</Button></div>}

            {nextStatus ? (
              <Button
                className="w-full"
                disabled={advance.isPending}
                onClick={async () => {
                  const updated = await advance.mutate(nextStatus);
                  if (updated) {
                    toast.success(
                      nextStatus === BookingStatus.InProgress
                        ? "Job started"
                        : "Job completed",
                    );
                  }
                }}
              >
                {nextStatus === BookingStatus.InProgress ? (
                  <>
                    <PlayCircle />
                    {advance.isPending ? "Starting…" : "Start job"}
                  </>
                ) : (
                  <>
                    <CheckCircle2 />
                    {advance.isPending ? "Saving…" : "Mark complete"}
                  </>
                )}
              </Button>
            ) : data.Status === BookingStatus.InProgress ? (
              <div className="space-y-3 rounded-xl border p-3"><Button className="w-full" variant={showCloseout ? "outline" : "primary"} onClick={() => setShowCloseout((open) => !open)}>{showCloseout ? "Hide closeout form" : "Job completed"}</Button>{showCloseout && <><p className="font-semibold">Close service call</p><Label htmlFor="completion-description">Work completed</Label><Textarea id="completion-description" required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the work completed" /><Label htmlFor="amount-collected">Amount collected (optional)</Label><Input id="amount-collected" type="number" min="0" step="1" value={amountCollected} onChange={(e) => setAmountCollected(e.target.value)} placeholder="NPR" /><SignaturePad value={signature} onChange={setSignature} /><Button className="w-full" disabled={closeCall.isPending || !description.trim() || !signature} onClick={async () => { const updated = await closeCall.mutate({ Description: description.trim(), AmountCollected: amountCollected ? Number(amountCollected) : null, CustomerSignature: signature }); if (updated) { toast.success("Job completed and call closed"); setShowCloseout(false); } }}>{closeCall.isPending ? "Saving…" : "Confirm and close call"}</Button></>}</div>
            ) : (
              <p className="rounded-lg bg-slate-50 p-3 text-muted-foreground">
                {data.Status === BookingStatus.Pending
                  ? "Accept this job from Service Requests before you can start it."
                  : data.Status === BookingStatus.AwaitingPayment
                    ? data.VisitPaymentStatus === "PendingCollection"
                      ? "Collect the visit fee in cash to confirm this booking."
                      : "The booking is waiting for payment verification."
                  : data.Status === BookingStatus.Cancelled
                    ? "This job was cancelled."
                    : data.Status === BookingStatus.OnHold
                      ? "This job is pending. Resume it when the senior visit or parts are ready."
                    : "This job is finished — no further action is available."}
              </p>
            )}

            <p className="text-xs text-muted-foreground">
              Jobs move from Scheduled to In Progress. Put a job on hold when it needs a
              senior visit or parts; a signed close-out is required to complete it.
            </p>
          </CardContent>
        </Card>
      </div>

      {data.Status === BookingStatus.InProgress && (
        <QuotationPanel
          bookingId={data.Id}
          quotation={quotation.data}
          isLoading={quotation.isLoading}
          error={quotation.error}
          onRetry={() => void quotation.refetch()}
          onSaved={(saved) => quotation.setData(saved)}
        />
      )}
    </div>
  );
}

function SignaturePad({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
  };
  return <div className="space-y-1"><Label>Customer signature</Label><canvas ref={canvasRef} width={700} height={180} className="h-36 w-full touch-none rounded-md border bg-white" onPointerDown={(e) => { drawing.current = true; e.currentTarget.setPointerCapture(e.pointerId); const p = point(e); const ctx = e.currentTarget.getContext("2d")!; ctx.beginPath(); ctx.moveTo(p.x, p.y); }} onPointerMove={(e) => { if (!drawing.current) return; const p = point(e); const ctx = e.currentTarget.getContext("2d")!; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.strokeStyle = "#172554"; ctx.lineTo(p.x, p.y); ctx.stroke(); onChange(e.currentTarget.toDataURL("image/png")); }} onPointerUp={() => { drawing.current = false; }} /><Button type="button" size="sm" variant="outline" onClick={() => { const c = canvasRef.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); onChange(""); }}>Clear signature</Button>{!value && <p className="text-xs text-muted-foreground">Sign with a finger or mouse.</p>}</div>;
}

function QuotationPanel({
  bookingId,
  quotation,
  isLoading,
  error,
  onRetry,
  onSaved,
}: {
  bookingId: string;
  quotation: RepairQuotation | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onSaved: (quotation: RepairQuotation) => void;
}) {
  if (isLoading) {
    return <Card><CardContent className="p-5"><Skeleton className="h-24 w-full" /></CardContent></Card>;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Repair quotation</CardTitle>
      </CardHeader>
      <CardContent>
        {quotation ? (
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <QuotationDetailRow label="Labor">{formatCurrency(quotation.LaborAmount)}</QuotationDetailRow>
            <QuotationDetailRow label="Spare parts">{formatCurrency(quotation.PartsAmount)}</QuotationDetailRow>
            <QuotationDetailRow label="Visit fee credit">-{formatCurrency(quotation.VisitingFeeCredit)}</QuotationDetailRow>
            <QuotationDetailRow label="Remaining balance">{formatCurrency(quotation.AmountDue)}</QuotationDetailRow>
            <p className="sm:col-span-2 text-muted-foreground">
              Status: <strong>{quotation.Status}</strong>
              {quotation.Notes ? ` · ${quotation.Notes}` : ""}
            </p>
          </div>
        ) : (
          <QuotationForm bookingId={bookingId} onSaved={onSaved} />
        )}
      </CardContent>
    </Card>
  );
}

function QuotationForm({
  bookingId,
  onSaved,
}: {
  bookingId: string;
  onSaved: (quotation: RepairQuotation) => void;
}) {
  const [laborAmount, setLaborAmount] = useState("");
  const [partsAmount, setPartsAmount] = useState("");
  const [notes, setNotes] = useState("");
  const save = useMutation(async (payload: CreateQuotationRequest) =>
    createQuotation(bookingId, payload),
  );

  return (
    <form
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const saved = await save.mutate({
          LaborAmount: Number(laborAmount),
          PartsAmount: Number(partsAmount),
          Notes: notes.trim() || null,
        });
        if (saved) onSaved(saved);
      }}
    >
      {save.error && <ErrorState message={save.error} onRetry={() => save.reset()} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="labor-amount">Labor (NPR)</Label>
          <Input id="labor-amount" type="number" min="0" step="1" required value={laborAmount} onChange={(event) => setLaborAmount(event.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="parts-amount">Spare parts (NPR)</Label>
          <Input id="parts-amount" type="number" min="0" step="1" required value={partsAmount} onChange={(event) => setPartsAmount(event.target.value)} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="quotation-notes">Diagnosis and quotation notes</Label>
        <Textarea id="quotation-notes" rows={3} maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </div>
      <Button type="submit" disabled={save.isPending}>
        {save.isPending ? "Submitting…" : "Submit quotation"}
      </Button>
    </form>
  );
}

function QuotationDetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium text-foreground">{children}</p>
    </div>
  );
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" onClick={onClick}>
      <ArrowLeft />
      Back
    </Button>
  );
}

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-slate-400">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <div className="text-slate-700">{children}</div>
      </div>
    </div>
  );
}
