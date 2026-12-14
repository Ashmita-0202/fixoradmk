import { useCallback } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { EmptyState, ErrorState, LoadingState } from "@/components/feedback";
import { useApiData, useMutation } from "@/hooks/useApiData";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { getPendingBankPayments, reviewBankPayment } from "@/services/payments.service";
import type { PaymentRecord } from "@/types/api";

export function AdminPaymentsPage() {
  const loader = useCallback(() => getPendingBankPayments(), []);
  const { data, isLoading, error, refetch, setData } = useApiData<PaymentRecord[]>(loader, []);
  const review = useMutation(async ({ payment, approve }: { payment: PaymentRecord; approve: boolean }) => {
    const updated = await reviewBankPayment(payment.Id, approve);
    setData((current) => current?.filter((item) => item.Id !== updated.Id) ?? current);
    toast.success(approve ? "Bank payment verified" : "Bank payment rejected");
    return updated;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">Bank transfer review</h1>
        <p className="mt-1 text-sm text-muted-foreground">Match each submitted reference with the bank statement before approving it.</p>
      </div>

      {review.error && <ErrorState message={review.error} onRetry={() => review.reset()} />}
      {error ? (
        <ErrorState message={error} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <LoadingState rows={3} />
      ) : !data?.length ? (
        <EmptyState title="No transfers to review" description="Customer-submitted bank references will appear here." icon={<CreditCard className="size-6" />} />
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Booking</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead className="text-right">Review</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((payment) => (
                <TableRow key={payment.Id}>
                  <TableCell className="font-medium">{payment.BookingId}</TableCell>
                  <TableCell>{payment.Purpose === "VisitFee" ? "Visit fee" : "Repair balance"}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatCurrency(payment.Amount)}</TableCell>
                  <TableCell className="font-mono text-xs">{payment.BankReference ?? "Missing"}</TableCell>
                  <TableCell className="whitespace-nowrap">{formatDateTime(payment.CreatedAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" disabled={review.isPending} onClick={() => void review.mutate({ payment, approve: false })}>Reject</Button>
                      <Button size="sm" disabled={review.isPending} onClick={() => void review.mutate({ payment, approve: true })}>Verify</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}