import apiClient from "./apiClient";

/**
 * Lead & List API Services connecting to backend /api/lead and /api/lists routes
 */

export const getCountries = async () => {
  const response = await apiClient.get("/lead/country");
  return response.data;
};

export const getStatesByCountry = async (countryCode) => {
  const response = await apiClient.get("/lead/state", {
    params: { countryCode },
  });
  return response.data;
};

export const searchLeads = async ({
  keyword,
  location,
  countryCode = "",
  locationCoordinate = "",
  offset = 0,
  offsetToken = null,
  categories = [],
  limit = 10,
  minRating = 0,
  isClaimed,
  hasWebsite = false,
  noWebsite = false,
  hasPhone = false,
  orderBy = "rating.value,desc",
}) => {
  const response = await apiClient.post("/lead/search", {
    keyword,
    location,
    ...(countryCode && { countryCode }),
    ...(locationCoordinate && { locationCoordinate }),
    ...(offsetToken && { offsetToken }),
    ...(offset > 0 && { offset }),
    categories,
    limit,
    minRating,
    isClaimed,
    ...(hasWebsite && { hasWebsite }),
    ...(noWebsite && { noWebsite }),
    ...(hasPhone && { hasPhone }),
    orderBy,
  });
  return response.data;
};

export const saveLeads = async (businesses, listIds = []) => {
  const payload = { businesses };
  if (Array.isArray(listIds) && listIds.length > 0) {
    payload.listIds = listIds;
  }
  const response = await apiClient.post("/lead/save", payload);
  return response.data;
};

export const getSavedLeads = async (listId = null) => {
  const response = await apiClient.get("/lead/saved", {
    params: listId ? { listId } : {},
  });
  return response.data;
};

export const updateSavedLead = async (id, updates) => {
  const response = await apiClient.patch(`/lead/saved/${id}`, updates);
  return response.data;
};

export const deleteSavedLead = async (id) => {
  const response = await apiClient.delete(`/lead/saved/${id}`);
  return response.data;
};

// ── Custom Lists (/api/lists) ────────────────────────────────────────────────

export const getLists = async () => {
  const response = await apiClient.get("/lists");
  return response.data;
};

export const createList = async ({ name, description = "", color = "#387ED1" }) => {
  const response = await apiClient.post("/lists", { name, description, color });
  return response.data;
};

export const updateList = async (id, updates) => {
  const response = await apiClient.patch(`/lists/${id}`, updates);
  return response.data;
};

export const deleteList = async (id) => {
  const response = await apiClient.delete(`/lists/${id}`);
  return response.data;
};

export const addLeadsToList = async (listId, leadIds) => {
  const response = await apiClient.post(`/lists/${listId}/leads`, { leadIds });
  return response.data;
};

export const removeLeadsFromList = async (listId, leadIds) => {
  const response = await apiClient.delete(`/lists/${listId}/leads`, {
    data: { leadIds },
  });
  return response.data;
};

const leadApi = {
  getCountries,
  getStatesByCountry,
  searchLeads,
  saveLeads,
  getSavedLeads,
  updateSavedLead,
  deleteSavedLead,
  getLists,
  createList,
  updateList,
  deleteList,
  addLeadsToList,
  removeLeadsFromList,
};

export default leadApi;
