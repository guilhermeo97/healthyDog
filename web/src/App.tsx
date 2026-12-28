import { Route, Routes } from "react-router";
import { SchoolFormPage } from "./admin/SchoolFormPage";
import { SchoolListPage } from "./admin/SchoolListPage";
import { TransferFormPage } from "./admin/TransferFormPage";
import { TransferListPage } from "./admin/TransferListPage";
import { UserFormPage } from "./admin/UserFormPage";
import { UserListPage } from "./admin/UserListPage";
import { AuthProvider } from "./auth/AuthProvider";
import { canManageSchools, isManager } from "./auth/permissions";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { RequireAccess } from "./auth/RequireAccess";
import { SessionGate } from "./auth/SessionGate";
import { ConsultationFormPage } from "./dogs/ConsultationFormPage";
import { DogFormPage } from "./dogs/DogFormPage";
import { DogListPage } from "./dogs/DogListPage";
import { DogPage } from "./dogs/DogPage";
import { MedicationFormPage } from "./dogs/MedicationFormPage";
import { AppLayout } from "./pages/AppLayout";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<SessionGate />}>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<HomePage />} />
              <Route path="/caes">
                <Route index element={<DogListPage />} />
                <Route path="novo" element={<DogFormPage />} />
                <Route path=":dogId">
                  <Route index element={<DogPage />} />
                  <Route path="editar" element={<DogFormPage />} />
                  <Route
                    path="medicamentos/novo"
                    element={<MedicationFormPage />}
                  />
                  <Route
                    path="medicamentos/:medicationId/editar"
                    element={<MedicationFormPage />}
                  />
                  <Route
                    path="consultas/nova"
                    element={<ConsultationFormPage />}
                  />
                  <Route
                    path="consultas/:consultationId/editar"
                    element={<ConsultationFormPage />}
                  />
                </Route>
              </Route>
              <Route element={<RequireAccess allow={isManager} />}>
                <Route path="/escolas">
                  <Route index element={<SchoolListPage />} />
                  <Route element={<RequireAccess allow={canManageSchools} />}>
                    <Route path="nova" element={<SchoolFormPage />} />
                  </Route>
                  <Route path=":schoolId/editar" element={<SchoolFormPage />} />
                </Route>
                <Route path="/usuarios">
                  <Route index element={<UserListPage />} />
                  <Route path="novo" element={<UserFormPage />} />
                  <Route path=":userId/editar" element={<UserFormPage />} />
                </Route>
                <Route path="/transferencias">
                  <Route index element={<TransferListPage />} />
                  <Route path="nova" element={<TransferFormPage />} />
                  <Route
                    path=":transferId/editar"
                    element={<TransferFormPage />}
                  />
                </Route>
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  );
}
