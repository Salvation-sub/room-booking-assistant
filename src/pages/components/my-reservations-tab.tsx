import { toast } from "@/hooks/use-toast";
import { ErrorBoundary, Suspense } from "@suspensive/react";
import { SuspenseQueries } from "@suspensive/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Calendar } from "lucide-react";

import { deleteReservation, getMyReservations, getRooms } from "../api";
import { EQUIPMENT_LABELS } from "../constants";
import type { Equipment } from "../types";
import { ReservationCard } from "./reservation-card";

export function MyReservationsTab() {
  const queryClient = useQueryClient();

  const { mutate: cancelReservation } = useMutation({
    mutationFn: deleteReservation,
    onSuccess: () => {
      toast({ title: "예약이 취소되었습니다" });
      void queryClient.invalidateQueries({
        queryKey: ["my-reservations"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["reservations"],
      });
    },
    onError: (error) => {
      const message = isAxiosError(error)
        ? (error.response?.data as { message?: string })?.message
        : undefined;
      toast({
        title: "예약 취소 실패",
        description:
          message ?? "예약 취소에 실패했습니다. 다시 시도해주세요.",
      });
    },
  });

  return (
    <div className="space-y-4">
      <ErrorBoundary
        fallback={
          <p>예약 내역을 불러오는 중 오류가 발생했습니다.</p>
        }
      >
        <Suspense fallback="loading...">
          <SuspenseQueries
            queries={[getMyReservations(), getRooms()]}
          >
            {([{ data: reservations }, { data: rooms }]) => {
              if (reservations.length === 0) {
                return (
                  <div className="text-muted-foreground py-20 text-center">
                    <Calendar className="mx-auto mb-4 h-12 w-12 opacity-50" />
                    <p>예약 내역이 없습니다.</p>
                  </div>
                );
              }

              const roomMap = new Map(
                rooms.map((room) => [room.id, room]),
              );

              return reservations.map((reservation) => {
                const room = roomMap.get(
                  reservation.roomId,
                );
                return (
                  <ReservationCard
                    key={reservation.id}
                    name={
                      room?.name ?? reservation.roomId
                    }
                    date={reservation.date}
                    startTime={reservation.start}
                    endTime={reservation.end}
                    capacity={reservation.attendees}
                    equipments={reservation.equipments.map(
                      (equipment: Equipment) =>
                        EQUIPMENT_LABELS[equipment] ?? equipment,
                    )}
                    onCancel={() =>
                      cancelReservation(reservation.id)
                    }
                  />
                );
              });
            }}
          </SuspenseQueries>
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
