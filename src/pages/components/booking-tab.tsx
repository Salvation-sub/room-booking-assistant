

import { DateField } from "@/components/date-field";
import { InputField } from "@/components/input-field";
import { SelectField } from "@/components/select-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { SubCard, SubCardContent, SubCardHeader } from "@/components/ui/sub-card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ErrorBoundary, Suspense } from "@suspensive/react";
import { SuspenseQueries, SuspenseQuery } from '@suspensive/react-query';
import { Tv, Presentation, Video, Volume2, Building2, Users } from "lucide-react";
import { parseAsIsoDate, parseAsString, useQueryState } from "nuqs";

import { getReservations, getRooms } from "../api";
import { RoomSelect } from "./room-select";
import { format, parseISO } from "date-fns";

/** 로컬 타임존 기준 오늘 날짜를 yyyy-MM-dd 형식으로 반환 */
const getTodayString = () => format(new Date(), 'yyyy-MM-dd');

/** 09:00 ~ 20:00, 30분 간격 시간 옵션 생성 */
const generateTimeOptions = () => {
  const options: { label: string; value: string }[] = [];
  for (let hour = 9; hour <= 20; hour++) {
    for (const minute of [0, 30]) {
      if (hour === 20 && minute === 30) continue; // 20:30 제외
      const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
      options.push({ label: time, value: time });
    }
  }
  return options;
};

const TIME_OPTIONS = generateTimeOptions();

export function BookingTab() {
  const [reservedDate, setReservedDate] = useQueryState(
    "reservedDate",
    parseAsString.withDefault(getTodayString())
  );

  const [bookingDate, setBookingDate] = useQueryState('bookingDate', parseAsString.withDefault(getTodayString()));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>예약 현황</CardTitle>
        </CardHeader>
        <CardContent>
          <DateField label="날짜 선택" value={parseISO(reservedDate)} onSelect={(date) => void setReservedDate(date ? format(date, 'yyyy-MM-dd') : null)} />
          <ErrorBoundary fallback={<p>예약 현황을 불러오는 중 오류가 발생했습니다.</p>}>
            <Suspense fallback="loading...">
              <SuspenseQuery {...getReservations(reservedDate)}>
                {({ data: reservations }) => reservations?.map((reservation) => (
                  <SubCard key={reservation.id}>
                    <SubCardHeader>{reservation.roomId}</SubCardHeader>
                    <SubCardContent>
                      <Badge variant="outline">{reservation.start} - {reservation.end}</Badge>
                      <Badge variant="outline">{reservation.attendees}명</Badge>
                    </SubCardContent>
                  </SubCard>
                )
                )}
              </SuspenseQuery>
            </Suspense>
          </ErrorBoundary>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>예약 조건</CardTitle>
        </CardHeader>
        <CardContent>
          <DateField label="날짜" value={parseISO(bookingDate)} onSelect={(date) => void setBookingDate(date ? format(date, 'yyyy-MM-dd') : null)} />
          <InputField label="참석 인원" placeholder="1" type="number" min={1} />
          <SelectField label="시작 시간" options={TIME_OPTIONS} />
          <SelectField label="종료 시간" options={TIME_OPTIONS} />
          <SelectField
            label="선호 층 (선택)"
            options={[
              { label: "전체", value: "all" },
              { label: "회의실 A", value: "room-1" },
              { label: "회의실 B", value: "room-2" },
              { label: "대회의실", value: "room-3" },
              { label: "소회의실", value: "room-4" },
            ]}
          />

          <div className="space-y-2">
            <Label>필요 장비</Label>
            <ToggleGroup type="multiple" variant="outline" spacing={2} size="sm">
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
        <CardContent>
          <RoomSelect selected name="회의실 1" floor={1} capacity={4} equipments={["tv", "whiteboard"]} />
          <RoomSelect name="회의실 2" floor={1} capacity={4} equipments={["tv", "whiteboard"]} />
          <Button size="lg">예약하기</Button>
        </CardContent>
      </Card>
    </div >
  );
}
