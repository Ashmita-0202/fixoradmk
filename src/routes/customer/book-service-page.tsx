import { useCallback, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Banknote, CreditCard, Info, Landmark, MapPin } from "lucide-react";
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { ErrorState } from "@/components/feedback";
import { useApiData, useMutation } from "@/hooks/useApiData";
import { remainingTimeSlots, formatCurrency, todayDateInputValue } from "@/lib/format";
import { listServices } from "@/services/categories.service";
import { createVisitCheckout, submitBankReference } from "@/services/payments.service";
import { createBooking } from "@/services/bookings.service";
import { getMyProfile } from "@/services/user.service";
import type { CheckoutSession, MyProfile, PaymentMethod, ServiceCategory } from "@/types/api";

const NOTES_MAX_LENGTH = 500;

/**
 * Book a service.
 *
 * The selected service lives in the page rather than inside BookingForm so the
 * summary panel can react to it. Because the selection is a controlled prop and
 * not a remount, changing the service never discards the rest of the form.
 *
 * BookingForm is mounted with `key={profile.Id}` so its fields seed from props in
 * state initializers — the address prefills from the profile without an effect
 * writing to state after render.
 */
export function BookServicePage() {
  const [searchParams] = useSearchParams();

  const servicesLoader = useCallback(() => listServices(true), []);
  const profileLoader = useCallback(() => getMyProfile(), []);

  const services = useApiData(servicesLoader, []);
  const profile = useApiData(profileLoader, []);

  const [serviceId, setServiceId] = useState(searchParams.get("service") ?? "");

  if (services.error) {
    return (
      <div className="space-y-4">
        <Heading />
        <ErrorState message={services.error} onRetry={() => void services.refetch()} />
      </div>
    );
  }

  const activeServices = services.data ?? [];
  const selectedService = activeServices.find((service) => service.Id === serviceId);

  return (
    <div className="space-y-6">
      <Heading />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle className="text-base">Booking details</CardTitle>
              <CardDescription>Tell us what you need and when</CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            {services.isLoading || profile.isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : profile.error ? (
              <ErrorState message={profile.error} onRetry={() => void profile.refetch()} />
            ) : (
              <BookingForm
                key={profile.data?.Id ?? "profile"}
                profile={profile.data}
                services={activeServices}
                serviceId={serviceId}
                onServiceChange={setServiceId}
              />
            )}
          </CardContent>
        </Card>

        <SummaryPanel selectedService={selectedService} />
      </div>
    </div>
  );
}

/**
 * Booking form.
 *
 * The API derives the visit fee from the selected category; the displayed amount
 * is informational and is never sent as a trusted payment amount.
 */
function BookingForm({
  profile,
  services,
  serviceId,
  onServiceChange,
}: {
  profile: MyProfile | null;
  services: ServiceCategory[];
  serviceId: string;
  onServiceChange: (id: string) => void;
}) {
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [address, setAddress] = useState(profile?.Address ?? "");
  const [notes, setNotes] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedIssue, setSelectedIssue] = useState("");
  const [issueError, setIssueError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [checkoutSession, setCheckoutSession] = useState<CheckoutSession | null>(null);
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [gatewayMessage, setGatewayMessage] = useState("");
  const [locationUrl, setLocationUrl] = useState("");
  const [locationMessage, setLocationMessage] = useState("");
  const [bankReference, setBankReference] = useState("");
  const checkoutRequest = useRef<{ fingerprint: string; key: string } | null>(null);

  const selectedService = services.find((service) => service.Id === serviceId);
  const issueEntries = (selectedService?.Issues ?? "").split(/\r?\n/).map((line) => {
    const [product, ...description] = line.split("|").map((part) => part.trim());
    return product && description.length ? { product, issue: description.join(" | ") } : { product: "Other", issue: line.trim() };
  }).filter((entry) => entry.issue);
  const products = [...new Set(issueEntries.map((entry) => entry.product))];
  const productIssues = issueEntries.filter((entry) => entry.product === selectedProduct);
  const availableSlots = remainingTimeSlots(scheduledDate);

  const captureLocation = () => {
    if (!navigator.geolocation) { setLocationMessage("Location is not available in this browser."); return; }
    setLocationMessage("Getting your location…");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const url = `https://maps.google.com/?q=${coords.latitude},${coords.longitude}`;
      setLocationUrl(url);
      setLocationMessage("Location added to booking notes.");
      setNotes((current) => `${current.replace(/\n?Map location: https:\/\/maps\.google\.com\/\?q=[^\n]*/g, "")}\nMap location: ${url}`.trim());
    }, () => setLocationMessage("Location permission was unavailable. You can still enter your address."), { enableHighAccuracy: true, timeout: 10000 });
  };

  const submit = useMutation(async () => {
    const payload = {
      ServiceCategoryId: serviceId,
      ScheduledDate: scheduledDate,
      ScheduledTime: scheduledTime,
      Address: address.trim(),
      Notes: [selectedIssue ? `Selected issue: ${selectedProduct}: ${selectedIssue}` : "", notes.trim()].filter(Boolean).join("\n") || null,
      Method: paymentMethod,
    };
    const fingerprint = JSON.stringify(payload);
    if (checkoutRequest.current?.fingerprint !== fingerprint) {
      checkoutRequest.current = { fingerprint, key: crypto.randomUUID() };
    }
    return createVisitCheckout(payload, checkoutRequest.current.key);
  });
  const cashBooking = useMutation(async () => createBooking({
    ServiceCategoryId: serviceId,
    ScheduledDate: scheduledDate,
    ScheduledTime: scheduledTime,
    Address: address.trim(),
    Notes: [selectedIssue ? `Selected issue: ${selectedProduct}: ${selectedIssue}` : "", notes.trim()].filter(Boolean).join("\n") || null,
  }));
  const submitReference = useMutation(async () => {
    if (!checkoutSession) return null;
    return submitBankReference(checkoutSession.PaymentId, bankReference.trim());
  });

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!remainingTimeSlots(scheduledDate, new Date()).includes(scheduledTime)) { setIssueError("Choose an available time slot after the current time."); return; }
    if (issueEntries.length > 0 && (!selectedProduct || !selectedIssue)) {
      setIssueError("Choose a product and its issue before continuing.");
      return;
    }
    setIssueError("");
    if (paymentMethod === "Cash") {
      const booking = await cashBooking.mutate();
      if (booking) setCreatedBookingId(booking.Id);
      return;
    }
    if (paymentMethod === "Esewa") {
      setGatewayMessage("");
      const checkout = await submit.mutate();
      if (!checkout?.PaymentUrl || !checkout.PaymentFields) return;
      const gatewayForm = document.createElement("form");
      gatewayForm.method = "POST";
      gatewayForm.action = checkout.PaymentUrl;
      for (const [name, value] of Object.entries(checkout.PaymentFields)) {
        const field = document.createElement("input");
        field.type = "hidden";
        field.name = name;
        field.value = value;
        gatewayForm.append(field);
      }
      document.body.append(gatewayForm);
      gatewayForm.submit();
      return;
    }
    if (paymentMethod === "Khalti") {
      setGatewayMessage("");
      const checkout = await submit.mutate();
      if (checkout?.PaymentUrl) window.location.assign(checkout.PaymentUrl);
      return;
    }
    setGatewayMessage("Khalti and bank-transfer checkout are not configured yet. Choose eSewa sandbox or cash for this demo.");
  };

  if (services.length === 0) {
    return (
      <Alert variant="info">
        <Info />
        <AlertDescription>
          No services are available for booking yet. Please check back later.
        </AlertDescription>
      </Alert>
    );
  }

  if (checkoutSession) {
    return (
      <div className="space-y-4">
        <Alert variant={checkoutSession.Status === "PendingVerification" ? "info" : "warning"}>
          <Info />
          <AlertDescription>
            {checkoutSession.Instructions ?? "Your booking is not confirmed until the payment is verified."}
          </AlertDescription>
        </Alert>
        {checkoutSession.BankDetails && (
          <dl className="grid gap-3 rounded-lg border border-slate-200 p-4 text-sm sm:grid-cols-2">
            <BankDetail label="Bank" value={checkoutSession.BankDetails.BankName} />
            <BankDetail label="Branch" value={checkoutSession.BankDetails.Branch} />
            <BankDetail label="Account name" value={checkoutSession.BankDetails.AccountName} />
            <BankDetail label="Account number" value={checkoutSession.BankDetails.AccountNumber} />
            <BankDetail label="Exact amount" value={formatCurrency(checkoutSession.Amount)} />
          </dl>
        )}
        {checkoutSession.Method === "BankTransfer" && checkoutSession.Status === "Pending" && (
          <div className="space-y-2">
            <Label htmlFor="bank-reference">Bank transaction reference</Label>
            <Input id="bank-reference" required maxLength={120} value={bankReference} onChange={(event) => setBankReference(event.target.value)} />
            {submitReference.error && <ErrorState message={submitReference.error} onRetry={() => submitReference.reset()} />}
            <Button
              disabled={!bankReference.trim() || submitReference.isPending}
              onClick={async () => {
                const payment = await submitReference.mutate();
                if (payment) setCheckoutSession({ ...checkoutSession, Status: payment.Status });
              }}
            >
              {submitReference.isPending ? "Submitting…" : "Submit transfer reference"}
            </Button>
          </div>
        )}
        {checkoutSession.Status === "PendingVerification" && (
          <p className="text-sm font-medium text-amber-800">Transfer submitted. Booking confirmation is waiting for Fixora verification.</p>
        )}
        {checkoutSession.Method === "Cash" && (
          <p className="text-sm text-muted-foreground">Visit fee: {formatCurrency(checkoutSession.Amount)} · Payment status: {checkoutSession.Status}</p>
        )}
        <Button variant="outline" asChild>
          <Link to={`/customer/bookings/${checkoutSession.BookingId}`}>View booking status</Link>
        </Button>
      </div>
    );
  }

  if (createdBookingId) {
    return <div className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-6"><h2 className="font-display text-xl font-bold text-emerald-950">Your service request is in</h2><p className="text-sm leading-6 text-emerald-900">A manager or approved service provider can now accept or assign this booking. Pay the visit fee in cash when the technician arrives.</p><Button asChild><Link to={`/customer/bookings/${createdBookingId}`}>View booking</Link></Button></div>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {submit.error && <ErrorState message={submit.error} onRetry={() => submit.reset()} />}
      {cashBooking.error && <ErrorState message={cashBooking.error} onRetry={() => cashBooking.reset()} />}
      {gatewayMessage && <Alert variant="info"><Info /><AlertDescription>{gatewayMessage}</AlertDescription></Alert>}

      <div className="space-y-1.5">
        <Label htmlFor="service">Service</Label>
        <Select value={serviceId} onValueChange={(value) => { onServiceChange(value); setSelectedProduct(""); setSelectedIssue(""); setIssueError(""); }}>
          <SelectTrigger id="service">
            <SelectValue placeholder="Choose a service" />
          </SelectTrigger>
          <SelectContent>
            {services.map((service) => (
              <SelectItem key={service.Id} value={service.Id}>
                {service.CategoryName} — {formatCurrency(service.VisitingFee ?? service.BaseServiceCharge)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {issueEntries.length > 0 && <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label htmlFor="product">Product <span className="text-red-600">*</span></Label><Select value={selectedProduct} onValueChange={(value) => { setSelectedProduct(value); setSelectedIssue(""); setIssueError(""); }}><SelectTrigger id="product"><SelectValue placeholder="Choose a product" /></SelectTrigger><SelectContent>{products.map((product) => <SelectItem key={product} value={product}>{product}</SelectItem>)}</SelectContent></Select></div>
        <div className="space-y-1.5"><Label htmlFor="issue">Issue <span className="text-red-600">*</span></Label><Select value={selectedIssue} onValueChange={setSelectedIssue} disabled={!selectedProduct}><SelectTrigger id="issue"><SelectValue placeholder={selectedProduct ? "Choose the issue" : "Choose a product first"} /></SelectTrigger><SelectContent>{productIssues.map((entry) => <SelectItem key={entry.issue} value={entry.issue}>{entry.issue}</SelectItem>)}</SelectContent></Select></div>
        {issueError && <p className="text-sm text-red-600 sm:col-span-2">{issueError}</p>}
      </div>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="date">Preferred date</Label>
          <Input
            id="date"
            type="date"
            required
            min={todayDateInputValue()}
            value={scheduledDate}
            onChange={(event) => { setScheduledDate(event.target.value); setScheduledTime(""); }}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="time">Preferred time</Label>
          <Select value={scheduledTime} onValueChange={setScheduledTime}>
            <SelectTrigger id="time">
              <SelectValue placeholder="Choose a time slot" />
            </SelectTrigger>
            <SelectContent>
              {availableSlots.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {scheduledDate === todayDateInputValue() && availableSlots.length === 0 && <p className="text-sm text-amber-700">No remaining slots today. Choose another date.</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">Service address</Label>
        <Input
          id="address"
          required
          placeholder="Where should the technician come?"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />
        <Button type="button" variant="outline" size="sm" onClick={captureLocation}><MapPin className="size-4" />Use my location (optional)</Button>
        {locationMessage && <p className="text-xs text-muted-foreground">{locationMessage} {locationUrl && <a className="underline" href={locationUrl} target="_blank" rel="noreferrer">View map</a>}</p>}
        <p className="text-xs text-muted-foreground">
          Defaults to the address on your profile. Change it here if the technician
          should come somewhere else.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes (optional)</Label>
        <Textarea
          id="notes"
          rows={4}
          maxLength={NOTES_MAX_LENGTH}
          placeholder="Anything the technician should know — model number, symptoms, access instructions."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          {notes.length}/{NOTES_MAX_LENGTH}
        </p>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-foreground">Payment method</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <PaymentMethodOption value="Khalti" selected={paymentMethod} onSelect={(value) => { setPaymentMethod(value); setGatewayMessage(""); }} icon={<CreditCard />} title="Khalti" detail="Sandbox testing" />
          <PaymentMethodOption value="Esewa" selected={paymentMethod} onSelect={(value) => { setPaymentMethod(value); setGatewayMessage(""); }} icon={<CreditCard />} title="eSewa" detail="Sandbox testing" />
          <PaymentMethodOption value="BankTransfer" selected={paymentMethod} onSelect={(value) => { setPaymentMethod(value); setGatewayMessage(""); }} icon={<Landmark />} title="Bank transfer" detail="Gateway setup needed" />
          <PaymentMethodOption value="Cash" selected={paymentMethod} onSelect={setPaymentMethod} icon={<Banknote />} title="Cash to technician" detail="Confirmed after collection" />
        </div>
      </fieldset>

      {paymentMethod === "Esewa" && <Alert variant="info"><Info /><AlertDescription>eSewa sandbox login: test ID 9711111111 (or another ID listed in eSewa’s test credentials), password Nepal@123. If prompted, use token 123456 or MPIN 1122. This is test mode only.</AlertDescription></Alert>}
      {paymentMethod === "Khalti" && <Alert variant="info"><Info /><AlertDescription>Khalti sandbox requires a merchant test secret key configured on the API. Sandbox test mobile numbers use MPIN 1111 and OTP 987654.</AlertDescription></Alert>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-sm text-muted-foreground">
          {selectedService
            ? `Visit and diagnosis fee ${formatCurrency(selectedService.VisitingFee ?? selectedService.BaseServiceCharge)}`
            : "Select a service to see its visit fee"}
        </p>
        <Button type="submit" disabled={submit.isPending || cashBooking.isPending}>
          <CreditCard />
          {cashBooking.isPending || submit.isPending ? "Submitting…" : paymentMethod === "Cash" ? "Book service" : `Continue with ${paymentMethod === "BankTransfer" ? "bank transfer" : paymentMethod}`}
        </Button>
      </div>
    </form>
  );
}

function SummaryPanel({ selectedService }: { selectedService?: ServiceCategory }) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="text-base">Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {selectedService ? (
          <>
            <Row label="Service" value={selectedService.CategoryName} />
            {selectedService.EstimatedDuration && (
              <Row label="Estimated duration" value={selectedService.EstimatedDuration} />
            )}
            <Row
              label="Visit and diagnosis fee"
              value={formatCurrency(selectedService.VisitingFee ?? selectedService.BaseServiceCharge)}
            />
            <p className="text-xs text-muted-foreground">
              This advance is credited toward your final repair bill.
            </p>
          </>
        ) : (
          <p className="text-muted-foreground">
            Choose a service to see its visit fee and estimated duration.
          </p>
        )}

        <p className="border-t border-slate-100 pt-3 text-xs text-muted-foreground">
          Your booking is confirmed only after the payment provider confirms your
          visit fee. Khalti payment verification happens on the server.
        </p>
      </CardContent>
    </Card>
  );
}

function Heading() {
  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
        Book a service
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Choose a service and tell us when you need it.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  );
}

function PaymentMethodOption({
  value,
  selected,
  onSelect,
  icon,
  title,
  detail,
}: {
  value: PaymentMethod;
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  icon: React.ReactNode;
  title: string;
  detail: string;
}) {
  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-left ${selected === value ? "border-blue-700 bg-blue-50" : "border-slate-200"}`}>
      <input type="radio" name="payment-method" value={value} checked={selected === value} onChange={() => onSelect(value)} />
      <span className="text-blue-700">{icon}</span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-foreground">{title}</span>
        <span className="block text-xs text-muted-foreground">{detail}</span>
      </span>
    </label>
  );
}

function BankDetail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="break-words font-medium text-foreground">{value || "Not configured"}</dd>
    </div>
  );
}
