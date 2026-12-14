import { useCallback } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui";
import { ErrorState, LoadingState } from "@/components/feedback";
import { useApiData, useMutation } from "@/hooks/useApiData";
import { formatSchedule } from "@/lib/format";
import { assignTechnician, getAllBookings } from "@/services/bookings.service";
import { listTechnicians } from "@/services/technicians.service";
import type { Booking, Technician } from "@/types/api";
import { TechnicianApprovalStatus } from "@/types/enums";

export function ManagerBookingsPage() {
  const loadBookings = useCallback(() => getAllBookings(), []);
  const loadTechs = useCallback(() => listTechnicians(true), []);
  const bookings = useApiData<Booking[]>(loadBookings, []);
  const technicians = useApiData<Technician[]>(loadTechs, []);
  const assign = useMutation(async ({ bookingId, technicianId }: { bookingId: string; technicianId: string }) => {
    const updated = await assignTechnician(bookingId, technicianId);
    bookings.setData((current) => current?.map((item) => item.Id === updated.Id ? updated : item) ?? current);
    toast.success("Technician assigned to booking");
    return updated;
  });
  const activeTechs = (technicians.data ?? []).filter((t) => t.IsActive && t.ApprovalStatus === TechnicianApprovalStatus.Approved);
  return <div className="space-y-6">
    <div><h1 className="font-display text-2xl font-bold">Bookings & assignments</h1><p className="mt-1 text-sm text-muted-foreground">Review customer requests and assign an approved service provider.</p></div>
    {(bookings.error || technicians.error || assign.error) && <ErrorState message={bookings.error ?? technicians.error ?? assign.error ?? "Unable to load bookings."} onRetry={() => { void bookings.refetch(); void technicians.refetch(); assign.reset(); }} />}
    {bookings.isLoading || technicians.isLoading ? <LoadingState rows={5} /> : <div className="grid gap-4">{(bookings.data ?? []).map((booking) => <Card key={booking.Id}>
      <CardHeader className="pb-2"><CardTitle className="text-base">{booking.ServiceName}</CardTitle></CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="space-y-1 text-sm"><p><b>Customer:</b> {booking.CustomerName}</p><p><b>When:</b> {formatSchedule(booking.ScheduledDate, booking.ScheduledTime)}</p><p><b>Address:</b> {booking.Address}</p><p><b>Status:</b> {booking.Status} · <b>Assigned:</b> {booking.TechnicianName ?? "No provider yet"}</p></div>
        {booking.Status === "Pending" && <Assignment booking={booking} technicians={activeTechs} pending={assign.isPending} onAssign={(technicianId) => void assign.mutate({ bookingId: booking.Id, technicianId })} />}
      </CardContent>
    </Card>)}{(bookings.data ?? []).length === 0 && <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">No bookings yet.</p>}</div>}
  </div>;
}

function Assignment({ booking, technicians, pending, onAssign }: { booking: Booking; technicians: Technician[]; pending: boolean; onAssign: (id: string) => void }) {
  const selectId = `tech-${booking.Id}`;
  return <div className="min-w-[260px]"><Select onValueChange={onAssign} disabled={pending || technicians.length === 0}><SelectTrigger id={selectId}><SelectValue placeholder={technicians.length ? "Assign provider" : "No active approved provider"} /></SelectTrigger><SelectContent>{technicians.map((technician) => <SelectItem key={technician.UserId} value={technician.UserId}>{technician.Name} · {technician.Specialty}</SelectItem>)}</SelectContent></Select></div>;
}
