import { queryOptions } from "@tanstack/react-query";
import axios from "axios";

import type {
  Room,
  Reservation,
  CreateReservationRequest,
  CreateReservationResponse,
  DeleteReservationResponse,
} from "./types";

export const fetchRooms = async (): Promise<Room[]> => {
  const { data } = await axios.get<Room[]>("/api/rooms");
  return data;
};

export const getRooms = () => queryOptions({
  queryKey: ["rooms"],
  queryFn: fetchRooms,  
})

export const fetchReservations = async (date: string): Promise<Reservation[]> => {
  const { data } = await axios.get<Reservation[]>("/api/reservations", {
    params: { date },
  });
  return data;
};

export const getReservations = (date: string) => queryOptions({
  queryKey: ["reservations", date],
  queryFn: () => fetchReservations(date),
})

export const createReservation = async (
  request: CreateReservationRequest
): Promise<CreateReservationResponse> => {
  const { data } = await axios.post<CreateReservationResponse>("/api/reservations", request);
  return data;
};


export const fetchMyReservations = async (): Promise<Reservation[]> => {
  const { data } = await axios.get<Reservation[]>("/api/my-reservations");
  return data;
};

export const getMyReservations = () => queryOptions({
  queryKey: ["my-reservations"],
  queryFn: fetchMyReservations,
})

export const deleteReservation = async (id: string): Promise<DeleteReservationResponse> => {
  const { data } = await axios.delete<DeleteReservationResponse>(`/api/reservations/${id}`);
  return data;
};
