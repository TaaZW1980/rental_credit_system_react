/**
 * Central route paths for feature modules.
 * Landlord / tenant / admin areas match role-based dashboards from the product proposal.
 */
export const ROUTES = {
  home: "/",

  auth: {
    login: "/login",
    register: "/register",
  },

  landlord: {
    root: "/landlord",
    dashboard: "/landlord",
    agreements: "/landlord/agreements",
    reports: "/landlord/reports",
    disputes: "/landlord/disputes",
    invitations: "/landlord/invitations",
    tenantSearch: "/landlord/tenants/search",
    profile: "/landlord/profile",
  },

  tenant: {
    root: "/tenant",
    dashboard: "/tenant",
    agreements: "/tenant/agreements",
    consent: "/tenant/consent",
    credit: "/tenant/credit",
    reports: "/tenant/reports",
    disputes: "/tenant/disputes",
    profile: "/tenant/profile",
  },

  admin: {
    root: "/admin",
    dashboard: "/admin",
  },
};
