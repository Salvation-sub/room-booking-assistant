import { RoomBookingPage } from "@/src/pages/RoomBookingPage";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from "react-router-dom";


const router = createBrowserRouter([
  {
    element: (
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Outlet />
      </main>
    ),
    children: [
      {
        path: "/",
        element: <RoomBookingPage />,
      },

      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);

const queryClient = new QueryClient()

export const Routes = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};
