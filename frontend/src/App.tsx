import { Navigate, Route, Routes, useParams } from "react-router-dom";

import DashboardLayout from "@/app/(dashboard)/layout";
import DashboardPage from "@/app/(dashboard)/page";
import BoardIdPage from "@/app/board/[boardId]/page";
import { Toaster } from "@/components/ui/sonner";
import { ConvexClientProvider } from "@/providers/convex-client-provider";
import { ModalProvider } from "@/providers/modal-provider";

// Keyed so that switching boards remounts the room.
const BoardRoute = () => {
  const { boardId } = useParams();
  return <BoardIdPage key={boardId} boardId={boardId!} />;
};

export const App = () => (
  <ConvexClientProvider>
    <Toaster theme="dark" closeButton richColors />
    <ModalProvider />
    <Routes>
      <Route
        path="/"
        element={
          <DashboardLayout>
            <DashboardPage />
          </DashboardLayout>
        }
      />
      <Route path="/board/:boardId" element={<BoardRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </ConvexClientProvider>
);
