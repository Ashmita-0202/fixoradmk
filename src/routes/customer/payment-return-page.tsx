import { useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, CircleAlert, LoaderCircle } from "lucide-react";
import { Button, Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { formatCurrency } from "@/lib/format";
import { verifyGatewayPayment } from "@/services/payments.service";
import type { PaymentVerificationResponse } from "@/types/api";

export function CustomerPaymentReturnPage() {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get("paymentId") ?? "";
  // eSewa's v2 success redirect carries its signed response as base64 JSON in
  // `data`. Keep the UUID in the merchant URL as the normal path, but read it
  // from that response too in case the gateway drops custom query parameters.
  const esewaResponse = decodeEsewaResponse(searchParams.get("data"));
  const transactionReference = searchParams.get("pidx")
    ?? searchParams.get("transaction_uuid")
    ?? esewaResponse?.transaction_uuid
    ?? "";
  const loader = useCallback(() => {
    if (!paymentId || !transactionReference) throw new Error("Payment reference is missing.");
    return verifyGatewayPayment(paymentId, transactionReference);
  }, [paymentId, transactionReference]);
  const result = useApiData<PaymentVerificationResponse>(loader, [paymentId, transactionReference], {
    enabled: Boolean(paymentId && transactionReference),
  });

  const payment = result.data?.Payment;
  const succeeded = payment?.Status === "Succeeded";

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            {result.isLoading ? (
              <LoaderCircle className="size-5 animate-spin text-blue-700" />
            ) : succeeded ? (
              <CheckCircle2 className="size-5 text-emerald-700" />
            ) : (
              <CircleAlert className="size-5 text-amber-700" />
            )}
            {result.isLoading
              ? "Verifying payment"
              : succeeded
                ? "Payment confirmed"
                : "Payment not confirmed"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {result.isLoading ? (
            <p className="text-muted-foreground">
              eSewa is checking the transaction. Fixora confirms payment only after the server
              verifies the transaction.
            </p>
          ) : result.error ? (
            <p role="alert" className="text-red-700">{result.error}</p>
          ) : payment ? (
            <>
              <p className="text-muted-foreground">
                {succeeded
                  ? "Your payment was verified by Fixora."
                  : "The booking remains unconfirmed. You can retry payment from its details."}
              </p>
              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                <Detail label="Amount" value={formatCurrency(payment.Amount)} />
                <Detail label="Status" value={payment.Status} />
                <Detail label="Transaction" value={payment.TransactionId ?? "Not available"} />
                <Detail label="Booking" value={result.data?.Booking.Id ?? "Not available"} />
              </div>
            </>
          ) : (
            <p role="alert" className="text-red-700">
              The payment reference was not returned. Your booking has not been confirmed.
            </p>
          )}

          {!result.isLoading && result.data?.Booking.Id && (
            <Button asChild>
              <Link to={`/customer/bookings/${result.data.Booking.Id}`}>View booking</Link>
            </Button>
          )}
          {!result.isLoading && !result.data?.Booking.Id && (
            <Button variant="outline" asChild>
              <Link to="/customer/bookings">Back to bookings</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function decodeEsewaResponse(encoded: string | null): { transaction_uuid?: string } | null {
  if (!encoded) return null;
  try {
    const normalized = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const parsed: unknown = JSON.parse(atob(padded));
    if (typeof parsed === "object" && parsed !== null && "transaction_uuid" in parsed
      && typeof parsed.transaction_uuid === "string") {
      return { transaction_uuid: parsed.transaction_uuid };
    }
  } catch {
    // The backend still verifies every payment against eSewa's status API.
  }
  return null;
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="truncate font-medium text-foreground">{value}</p>
    </div>
  );
}
