import { parseAsStringLiteral, useQueryState } from "nuqs";
import { PropsWithChildren } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookingTab } from "@/src/pages/components/booking-tab";
import { MyReservationsTab } from "@/src/pages/components/my-reservations-tab";

const TAB_VALUES = ["booking", "my-reservations"] as const;
type TabValue = (typeof TAB_VALUES)[number];

export function RoomBookingPage() {
  const [currentTab, setCurrentTab] = useQueryState(
    "tab",
    parseAsStringLiteral(TAB_VALUES).withDefault("booking"),
  );

  return (
    <>
      <Title>회의실 예약</Title>
      <Tabs defaultValue={currentTab} onValueChange={(value: string) => {
        if (TAB_VALUES.includes(value as TabValue)) {
          void setCurrentTab(value as TabValue);
        }
      }}>
        <TabsList className="mb-6">
          <TabsTrigger value="booking">예약하기</TabsTrigger>
          <TabsTrigger value="my-reservations">내 예약</TabsTrigger>
        </TabsList>

        <TabsContent value="booking">
          <BookingTab />
        </TabsContent>

        <TabsContent value="my-reservations">
          <MyReservationsTab />
        </TabsContent>
      </Tabs>
    </>
  );
}

function Title({ children }: PropsWithChildren) {
  return <h1 className="text-foreground mb-8 text-3xl font-bold">{children}</h1>;
}
