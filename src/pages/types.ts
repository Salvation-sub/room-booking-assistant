export type Equipment = "tv" | "whiteboard" | "video" | "speaker";

export interface Room {
  id: string;
  name: string;
  floor: number;
  capacity: number;
  equipments: Equipment[];
}

export interface Reservation {
  id: string;
  roomId: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  end: string; // HH:mm
  attendees: number;
  equipments: Equipment[];
  userId?: string;
}

export interface CreateReservationRequest {
  roomId: string;
  date: string;
  start: string;
  end: string;
  attendees: number;
  equipments: Equipment[];
}

export interface CreateReservationSuccessResponse {
  ok: true;
  reservation: Reservation;
}

export interface CreateReservationErrorResponse {
  ok: false;
  code: "CONFLICT" | "INVALID" | "NOT_FOUND";
  message: string;
}

export type CreateReservationResponse =
  | CreateReservationSuccessResponse
  | CreateReservationErrorResponse;

export interface DeleteReservationResponse {
  ok: boolean;
}
