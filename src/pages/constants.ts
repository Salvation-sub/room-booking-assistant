import type { Equipment } from "./types";

export const TIMELINE_START_HOUR = 9;
export const TIMELINE_END_HOUR = 20;
export const TIME_SLOT_INTERVAL_MINUTES = 30;


export const generateTimeOptions = () => {
  const options: { label: string; value: string }[] = [];

  for (let hour = TIMELINE_START_HOUR; hour <= TIMELINE_END_HOUR; hour++) {
    for (let minute = 0; minute < 60; minute += TIME_SLOT_INTERVAL_MINUTES) {
      if (hour === TIMELINE_END_HOUR && minute > 0) break;

      const time = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
      options.push({ label: time, value: time });
    }
  }

  return options;
};

export const TIME_OPTIONS = generateTimeOptions();


export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  tv: "TV",
  whiteboard: "화이트보드",
  video: "화상회의",
  speaker: "스피커",
};


export const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};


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

  return newStartMin < existingEndMin && newEndMin > existingStartMin;
};
