import { DateField } from "@/components/date-field";
import { InputField } from "@/components/input-field";
import { SelectField } from "@/components/select-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  SubCard,
  SubCardContent,
  SubCardHeader,
} from "@/components/ui/sub-card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useToast } from "@/hooks/use-toast";
import { ErrorBoundary, Suspense } from "@suspensive/react";
import { SuspenseQueries, SuspenseQuery } from "@suspensive/react-query";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { format, parseISO } from "date-fns";
import { Tv, Presentation, Video, Volume2 } from "lucide-react";
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryState,
} from "nuqs";

import { createReservation, getReservations, getRooms } from "../api";
import {
  EQUIPMENT_LABELS,
  hasTimeConflict,
  TIME_OPTIONS,
  timeToMinutes,
} from "../constants";
import type { Equipment, Room } from "../types";
import { RoomSelect } from "./room-select";



const getTodayString = () => format(new Date(), "yyyy-MM-dd");

export function BookingTab() {
  const { toast } = useToast();
  const queryClient = useQueryClient();


  const [reservedDate, setReservedDate] = useQueryState(
    "reservedDate",
    parseAsString.withDefault(getTodayString()),
  );

  const [bookingDate, setBookingDate] = useQueryState(
    "bookingDate",
    parseAsString.withDefault(getTodayString()),
  );
  const [startTime, setStartTime] = useQueryState("startTime", parseAsString);
  const [endTime, setEndTime] = useQueryState("endTime", parseAsString);
  const [attendees, setAttendees] = useQueryState(
    "attendees",
    parseAsInteger.withDefault(1),
  );
  const [equipments, setEquipments] = useQueryState(
    "equipments",
    parseAsArrayOf(parseAsString).withDefault([]),
  );
  const [preferredFloor, setPreferredFloor] = useQueryState(
    "floor",
    parseAsString,
  );
  const [selectedRoomId, setSelectedRoomId] = useQueryState(
    "roomId",
    parseAsString,
  );

  const isEndTimeInvalid =
    startTime != null &&
    endTime != null &&
    timeToMinutes(endTime) <= timeToMinutes(startTime);
  const isAttendeesInvalid = attendees < 1;

  const { mutate: reserve, isPending: isReserving } = useMutation({
    mutationFn: createReservation,
    onSuccess: () => {
      toast({ title: "예약이 완료되었습니다" });
      void queryClient.invalidateQueries({ queryKey: ["reservations"] });
      void queryClient.invalidateQueries({
        queryKey: ["my-reservations"],
      });
      void setSelectedRoomId(null);
    },
    onError: (error) => {
      const message = isAxiosError(error)
        ? (error.response?.data as { message?: string })?.message
        : undefined;
      toast({
        title: "예약 실패",
        description:
          message ?? "예약에 실패했습니다. 다시 시도해주세요.",
      });
    },
  });

  const handleReserve = () => {
    const validations = [
      { invalid: !selectedRoomId, message: "회의실을 선택해주세요" },
      { invalid: !startTime || !endTime, message: "시작 시간과 종료 시간을 선택해주세요" },
      { invalid: isEndTimeInvalid, message: "종료 시간은 시작 시간보다 늦어야 합니다" },
      { invalid: isAttendeesInvalid, message: "참석 인원은 1명 이상이어야 합니다" },
    ];

    const firstError = validations.find((validation) => validation.invalid);
    if (firstError) {
      toast({ title: firstError.message });
      return;
    }

    reserve({
      roomId: selectedRoomId!,
      date: bookingDate,
      start: startTime!,
      end: endTime!,
      attendees,
      equipments: equipments as Equipment[],
    });
  };
  // 센션 컴포넌트로 나누기
  // title,  content : children

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>예약 현황</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DateField
            label="날짜 선택"
            value={parseISO(reservedDate)}
            onSelect={(date) =>
              void setReservedDate(
                date ? format(date, "yyyy-MM-dd") : null,
              )
            }
          />

          <ErrorBoundary
            fallback={
              <p>예약 현황을 불러오는 중 오류가 발생했습니다.</p>
            }
          >
            <Suspense fallback="loading...">
              <SuspenseQueries
                queries={[
                  getRooms(),
                  getReservations(reservedDate),
                ]}
              >
                {([{ data: rooms }, { data: reservations }]) =>
                  rooms.map((room) => {
                    const roomReservations =
                      reservations.filter(
                        (reservation) => reservation.roomId === room.id,
                      );

                    return (
                      <SubCard key={room.id}>
                        <SubCardHeader>
                          {room.name}
                        </SubCardHeader>
                        <SubCardContent>
                          {roomReservations.length > 0 ? (
                            roomReservations.map((reservation) => (
                              <Badge
                                key={reservation.id}
                                variant="outline"
                              >
                                {reservation.start} - {reservation.end}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-muted-foreground text-sm">
                              예약 없음
                            </span>
                          )}
                        </SubCardContent>
                      </SubCard>
                    );
                  })
                }
              </SuspenseQueries>
            </Suspense>
          </ErrorBoundary>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>예약 조건</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DateField
            label="날짜"
            value={parseISO(bookingDate)}
            onSelect={(date) =>
              void setBookingDate(
                date ? format(date, "yyyy-MM-dd") : null,
              )
            }
          />

          <SelectField
            label="시작 시간"
            options={TIME_OPTIONS}
            value={startTime || undefined}
            onValueChange={(value) => void setStartTime(value)}
          />

          <div>
            <SelectField
              label="종료 시간"
              options={TIME_OPTIONS}
              value={endTime || undefined}
              onValueChange={(value) => void setEndTime(value)}
            />
          </div>

          <div>
            <InputField
              label="참석 인원"
              placeholder="1"
              type="number"
              min={1}
              value={attendees}
              onChange={(event) => {
                const parsedValue = event.target.valueAsNumber;
                void setAttendees(Number.isNaN(parsedValue) ? null : parsedValue);
              }}
            />
          </div>

          <ErrorBoundary
            fallback={
              <p>층 정보를 불러오는 중 오류가 발생했습니다.</p>
            }
          >
            <Suspense
              fallback={
                <SelectField
                  label="선호 층 (선택)"
                  options={[]}
                  disabled
                />
              }
            >
              <SuspenseQuery {...getRooms()}>
                {({ data: rooms }) => {
                  const floors = [
                    ...new Set(rooms.map((room) => room.floor)),
                  ].sort((floorA, floorB) => floorA - floorB);
                  const floorOptions = [
                    { label: "전체", value: "all" },
                    ...floors.map((floor) => ({
                      label: `${floor}층`,
                      value: String(floor),
                    })),
                  ];
                  return (
                    <SelectField
                      label="선호 층 (선택)"
                      options={floorOptions}
                      value={preferredFloor ?? "all"}
                      onValueChange={(value) =>
                        void setPreferredFloor(
                          value === "all" ? null : value,
                        )
                      }
                    />
                  );
                }}
              </SuspenseQuery>
            </Suspense>
          </ErrorBoundary>

          <div className="space-y-2">
            <Label>필요 장비</Label>
            <ToggleGroup
              type="multiple"
              variant="outline"
              spacing={2}
              size="sm"
              value={equipments}
              onValueChange={(values) =>
                void setEquipments(values.length > 0 ? values : null)
              }
            >
              <ToggleGroupItem value="tv">
                <Tv className="h-4 w-4" />
                TV
              </ToggleGroupItem>
              <ToggleGroupItem value="whiteboard">
                <Presentation className="h-4 w-4" />
                화이트보드
              </ToggleGroupItem>
              <ToggleGroupItem value="video">
                <Video className="h-4 w-4" />
                화상회의
              </ToggleGroupItem>
              <ToggleGroupItem value="speaker">
                <Volume2 className="h-4 w-4" />
                스피커
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>예약 가능한 회의실</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ErrorBoundary
            fallback={
              <p>회의실 목록을 불러오는 중 오류가 발생했습니다.</p>
            }
          >
            <Suspense fallback="loading...">
              <SuspenseQueries
                queries={[
                  getRooms(),
                  getReservations(bookingDate),
                ]}
              >
                {([{ data: rooms }, { data: reservations }]) => {
                  const hasEnoughCapacity = (room: Room) =>
                    room.capacity >= attendees;

                  const hasRequiredEquipments = (room: Room) =>
                    equipments.every((equipment) =>
                      room.equipments.includes(
                        equipment as Equipment,
                      ),
                    );

                  const matchesPreferredFloor = (room: Room) =>
                    !preferredFloor ||
                    room.floor === Number(preferredFloor);

                  const hasNoTimeConflict = (room: Room) => {
                    if (!startTime || !endTime || isEndTimeInvalid)
                      return true;
                    return !reservations
                      .filter(
                        (reservation) =>
                          reservation.roomId === room.id,
                      )
                      .some((reservation) =>
                        hasTimeConflict(
                          reservation.start,
                          reservation.end,
                          startTime,
                          endTime,
                        ),
                      );
                  };

                  // TODO: 함수화
                  const availableRooms = rooms.filter(
                    (room) =>
                      hasEnoughCapacity(room) &&
                      hasRequiredEquipments(room) &&
                      matchesPreferredFloor(room) &&
                      hasNoTimeConflict(room),
                  );

                  if (availableRooms.length === 0) {
                    return (
                      <p className="text-muted-foreground py-8 text-center text-sm">
                        조건에 맞는 예약 가능한 회의실이
                        없습니다.
                      </p>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {availableRooms.map((room) => (
                        <RoomSelect
                          key={room.id}
                          selected={
                            selectedRoomId === room.id
                          }
                          onSelect={() =>
                            void setSelectedRoomId(
                              selectedRoomId === room.id
                                ? null
                                : room.id,
                            )
                          }
                          name={room.name}
                          floor={room.floor}
                          capacity={room.capacity}
                          equipments={room.equipments.map(
                            (equipment) =>
                              EQUIPMENT_LABELS[equipment] ?? equipment,
                          )}
                        />
                      ))}
                    </div>
                  );
                }}
              </SuspenseQueries>
            </Suspense>
          </ErrorBoundary>

          <Button
            size="lg"
            className="w-full"
            disabled={isReserving}
            onClick={handleReserve}
          >
            {isReserving ? "예약 중..." : "예약하기"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
