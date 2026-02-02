import type { Equipment } from "./types";

// 타임라인 시간 범위 설정
export const TIMELINE_START_HOUR = 9;
export const TIMELINE_END_HOUR = 20;
export const TIME_SLOT_INTERVAL_MINUTES = 30;

// 시간 옵션 생성 (09:00 ~ 20:00, 30분 간격)
export const generateTimeOptions = () => {
  const options: { label: string; value: string }[] = [];

  for (let hour = TIMELINE_START_HOUR; hour <= TIMELINE_END_HOUR; hour++) {
    for (let minute = 0; minute < 60; minute += TIME_SLOT_INTERVAL_MINUTES) {
      // 마지막 시간(20:00)에는 00분만 추가
      if (hour === TIMELINE_END_HOUR && minute > 0) break;

      const time = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
      options.push({ label: time, value: time });
    }
  }

  return options;
};

export const TIME_OPTIONS = generateTimeOptions();

// 장비 레이블 매핑
export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: "TV",
  whiteboard: "화이트보드",
  video: "화상회의",
  speaker: "스피커",
};

// 시간 문자열을 분 단위로 변환
export const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// 시간 충돌 확인
export const hasTimeConflict = (
  existingStart: string,
  existingEnd: string,
  newStart: string,
  newEnd: string
): boolean => {
  const existingStartMin = timeToMinutes(existingStart);
  const existingEndMin = timeToMinutes(existingEnd);
  const newStartMin = timeToMinutes(newStart);
  const newEndMin = timeToMinutes(newEnd);

  // [start, end) 범위로 충돌 확인
  return newStartMin < existingEndMin && newEndMin > existingStartMin;
};
