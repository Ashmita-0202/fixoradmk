import { apiClient } from "@/lib/api-client";
import type {
  CheckoutSession,
  CreateQuotationRequest,
  CreateVisitPaymentRequest,
  PaymentRecord,
  PaymentVerificationResponse,
  PaymentMethod,
  RepairQuotation,
} from "@/types/api";

/**
 * Payment endpoints are server-owned: the API calculates amounts, creates
 * payment rows, verifies Khalti lookups, and confirms bookings.
 */
export async function createVisitCheckout(
  booking: CreateVisitPaymentRequest,
  idempotencyKey: string,
): Promise<CheckoutSession> {
  const { data } = await apiClient.post<CheckoutSession>(
    "/Payments/booking/visit",
    booking,
    { headers: { "Idempotency-Key": idempotencyKey } },
  );
  return data;
}

export async function verifyGatewayPayment(
  paymentId: string,
  transactionReference: string,
): Promise<PaymentVerificationResponse> {
  const { data } = await apiClient.post<PaymentVerificationResponse>(
    `/Payments/${paymentId}/verify`,
    { TransactionReference: transactionReference },
  );
  return data;
}

export async function submitBankReference(
  paymentId: string,
  reference: string,
): Promise<PaymentRecord> {
  const { data } = await apiClient.post<PaymentRecord>(
    `/Payments/${paymentId}/bank-reference`,
    { Reference: reference },
  );
  return data;
}

export async function collectCash(paymentId: string): Promise<PaymentRecord> {
  const { data } = await apiClient.post<PaymentRecord>(`/Payments/${paymentId}/cash/collect`);
  return data;
}

export async function getPendingBankPayments(): Promise<PaymentRecord[]> {
  const { data } = await apiClient.get<PaymentRecord[]>("/Payments/bank-transfers/pending");
  return data;
}

export async function reviewBankPayment(
  paymentId: string,
  approve: boolean,
): Promise<PaymentRecord> {
  const { data } = await apiClient.post<PaymentRecord>(
    `/Payments/${paymentId}/bank-review`,
    { Approve: approve },
  );
  return data;
}

export async function getVisitPayment(bookingId: string): Promise<PaymentRecord> {
  const { data } = await apiClient.get<PaymentRecord>(
    `/Payments/booking/${bookingId}/visit`,
  );
  return data;
}

export async function retryVisitPayment(
  bookingId: string,
  idempotencyKey: string,
): Promise<CheckoutSession> {
  const { data } = await apiClient.post<CheckoutSession>(
    `/Payments/booking/${bookingId}/visit/retry`,
    undefined,
    { headers: { "Idempotency-Key": idempotencyKey } },
  );
  return data;
}

export async function createQuotation(
  bookingId: string,
  quotation: CreateQuotationRequest,
): Promise<RepairQuotation> {
  const { data } = await apiClient.post<RepairQuotation>(
    `/Booking/${bookingId}/quotation`,
    quotation,
  );
  return data;
}

export async function getQuotation(bookingId: string): Promise<RepairQuotation | null> {
  const { data } = await apiClient.get<RepairQuotation | null>(
    `/Booking/${bookingId}/quotation`,
  );
  return data;
}

export async function approveQuotation(
  bookingId: string,
  method: PaymentMethod,
  idempotencyKey: string,
): Promise<CheckoutSession> {
  const { data } = await apiClient.post<CheckoutSession>(
    `/Booking/${bookingId}/quotation/approve`,
    { Method: method },
    { headers: { "Idempotency-Key": idempotencyKey } },
  );
  return data;
}

export async function getBalancePayment(bookingId: string): Promise<PaymentRecord> {
  const { data } = await apiClient.get<PaymentRecord>(
    `/Payments/booking/${bookingId}/balance`,
  );
  return data;
}

export async function retryBalancePayment(
  bookingId: string,
  idempotencyKey: string,
): Promise<CheckoutSession> {
  const { data } = await apiClient.post<CheckoutSession>(
    `/Payments/booking/${bookingId}/balance/retry`,
    undefined,
    { headers: { "Idempotency-Key": idempotencyKey } },
  );
  return data;
}