import { apiFetch, clearTokens, setTokens } from "./client";

export const authService = {
  login(username, password) {
    return apiFetch("/api/auth/token/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }).then((data) => {
      if (data.access) setTokens({ access: data.access, refresh: data.refresh });
      return data;
    });
  },

  register(payload) {
    return apiFetch("/api/auth/register/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  me() {
    return apiFetch("/api/auth/me/");
  },

  updateMe(payload) {
    return apiFetch("/api/auth/me/", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  logout() {
    clearTokens();
  },

  adminUsers() {
    return apiFetch("/api/auth/users/");
  },
};

export const agreementsService = {
  list() {
    return apiFetch("/api/agreements/");
  },
  create(payload) {
    return apiFetch("/api/agreements/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  update(id, payload) {
    return apiFetch(`/api/agreements/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};

export const consentsService = {
  list() {
    return apiFetch("/api/consents/");
  },
  create(payload) {
    return apiFetch("/api/consents/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

export const reportsService = {
  list() {
    return apiFetch("/api/reports/");
  },
  create(payload) {
    return apiFetch("/api/reports/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

export const creditScoresService = {
  list() {
    return apiFetch("/api/credit-scores/");
  },
};

export const profilesService = {
  landlordMe() {
    return apiFetch("/api/profiles/landlord/me/");
  },
  patchLandlordMe(payload) {
    return apiFetch("/api/profiles/landlord/me/", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
  tenantMe() {
    return apiFetch("/api/profiles/tenant/me/");
  },
  patchTenantMe(payload) {
    return apiFetch("/api/profiles/tenant/me/", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};

export const tenantSearchService = {
  search(q) {
    const qs = q ? `?q=${encodeURIComponent(q)}` : "";
    return apiFetch(`/api/tenants/search/${qs}`);
  },
};

export const dashboardService = {
  stats() {
    return apiFetch("/api/dashboard/stats/");
  },
};

export const invitationsService = {
  list() {
    return apiFetch("/api/invitations/");
  },
  create(payload) {
    return apiFetch("/api/invitations/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  remove(id) {
    return apiFetch(`/api/invitations/${id}/`, {
      method: "DELETE",
    });
  },
  validate(token) {
    const qs = token ? `?token=${encodeURIComponent(token)}` : "";
    return apiFetch(`/api/invitations/validate/${qs}`);
  },
};

export const disputesService = {
  list() {
    return apiFetch("/api/disputes/");
  },
  create(payload) {
    return apiFetch("/api/disputes/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  patch(id, payload) {
    return apiFetch(`/api/disputes/${id}/`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};
