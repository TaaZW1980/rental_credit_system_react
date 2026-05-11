import { Route, Routes } from "react-router-dom";
import { AdminDashboardPage } from "../modules/admin";
import {
  HomeRedirectPage,
  LoginPage,
  NotFoundPage,
  RegisterPage,
  RoleRoute,
} from "../modules/auth";
import {
  LandlordAgreementsPage,
  LandlordDashboardPage,
  LandlordDisputesPage,
  LandlordProfilePage,
  LandlordReportsPage,
  LandlordTenantSearchPage,
} from "../modules/landlord";
import { LandlordInvitationsPage } from "../modules/landlord/LandlordInvitationsPage";
import {
  TenantAgreementsPage,
  TenantConsentPage,
  TenantCreditPage,
  TenantDashboardPage,
  TenantDisputesPage,
  TenantProfilePage,
  TenantReportsPage,
} from "../modules/tenant";
import { ROUTES } from "../shared/constants/routes";
import { AppShell } from "../shared/layout/AppShell";

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.auth.login} element={<LoginPage />} />
      <Route path={ROUTES.auth.register} element={<RegisterPage />} />

      <Route element={<AppShell />}>
        <Route path={ROUTES.home} element={<HomeRedirectPage />} />

        <Route
          path={ROUTES.landlord.dashboard}
          element={
            <RoleRoute allowed={["landlord"]}>
              <LandlordDashboardPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.landlord.agreements}
          element={
            <RoleRoute allowed={["landlord"]}>
              <LandlordAgreementsPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.landlord.reports}
          element={
            <RoleRoute allowed={["landlord"]}>
              <LandlordReportsPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.landlord.disputes}
          element={
            <RoleRoute allowed={["landlord"]}>
              <LandlordDisputesPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.landlord.invitations}
          element={
            <RoleRoute allowed={["landlord"]}>
              <LandlordInvitationsPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.landlord.tenantSearch}
          element={
            <RoleRoute allowed={["landlord"]}>
              <LandlordTenantSearchPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.landlord.profile}
          element={
            <RoleRoute allowed={["landlord"]}>
              <LandlordProfilePage />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.tenant.dashboard}
          element={
            <RoleRoute allowed={["tenant"]}>
              <TenantDashboardPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.tenant.agreements}
          element={
            <RoleRoute allowed={["tenant"]}>
              <TenantAgreementsPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.tenant.consent}
          element={
            <RoleRoute allowed={["tenant"]}>
              <TenantConsentPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.tenant.credit}
          element={
            <RoleRoute allowed={["tenant"]}>
              <TenantCreditPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.tenant.reports}
          element={
            <RoleRoute allowed={["tenant"]}>
              <TenantReportsPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.tenant.disputes}
          element={
            <RoleRoute allowed={["tenant"]}>
              <TenantDisputesPage />
            </RoleRoute>
          }
        />
        <Route
          path={ROUTES.tenant.profile}
          element={
            <RoleRoute allowed={["tenant"]}>
              <TenantProfilePage />
            </RoleRoute>
          }
        />

        <Route
          path={ROUTES.admin.dashboard}
          element={
            <RoleRoute allowed={["admin"]}>
              <AdminDashboardPage />
            </RoleRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
