import apiClient from "./apiClient";

/**
 * Lead API Services connecting to backend /api/lead routes
 */

/**
 * Fetch all available countries for lead search
 * Route: GET /api/lead/country
 * @returns {Promise<{ success: boolean, data: Array }>}
 */
export const getCountries = async () => {
  const response = await apiClient.get("/lead/country");
  return response.data;
};

/**
 * Fetch states/regions for a given country code
 * Route: GET /api/lead/state?countryCode=IN
 * @param {string} countryCode - ISO 2-letter country code (e.g., 'IN', 'US')
 * @returns {Promise<{ success: boolean, data: Array }>}
 */
export const getStatesByCountry = async (countryCode) => {
  const response = await apiClient.get("/lead/state", {
    params: { countryCode },
  });
  return response.data;
};

/**
 * Search leads from Google My Business via DataForSEO & Geocoding
 * Route: POST /api/lead/search
 * @param {Object} searchParams
 * @param {string} searchParams.keyword - Required (e.g. "Plumber")
 * @param {string} searchParams.location - Required (e.g. "Mumbai" or "New York")
 * @param {Array<string>} [searchParams.categories] - Optional categories
 * @param {number} [searchParams.limit=10] - Number of leads to return
 * @param {number} [searchParams.minRating=0] - Filter by minimum rating
 * @param {boolean} [searchParams.isClaimed=true] - Filter by GMB claimed status
 * @param {string} [searchParams.orderBy="rating.value,desc"] - Sorting order
 * @returns {Promise<{ success: boolean, meta: Object, businesses: Array }>}
 */
export const searchLeads = async ({
  keyword,
  location,
  categories = [],
  limit = 10,
  minRating = 0,
  isClaimed,
  orderBy = "rating.value,desc",
}) => {
  const response = await apiClient.post("/lead/search", {
    keyword,
    location,
    categories,
    limit,
    minRating,
    isClaimed,
    orderBy,
  });
  return response.data;
};

/**
 * Save selected businesses/leads to the database
 * Route: POST /api/lead/save
 * @param {Array<Object>} businesses - List of formatted business objects to save
 * @returns {Promise<{ success: boolean, savedCount: number, leads: Array }>}
 */
export const saveLeads = async (businesses) => {
  const response = await apiClient.post("/lead/save", { businesses });
  return response.data;
};

/**
 * Fetch all saved leads for the logged-in user
 * Route: GET /api/lead/saved
 */
export const getSavedLeads = async () => {
  const response = await apiClient.get("/lead/saved");
  return response.data;
};

/**
 * Update a saved lead's status or listIds
 * Route: PATCH /api/lead/saved/:id
 */
export const updateSavedLead = async (id, updates) => {
  const response = await apiClient.patch(`/lead/saved/${id}`, updates);
  return response.data;
};

/**
 * Delete a saved lead
 * Route: DELETE /api/lead/saved/:id
 */
export const deleteSavedLead = async (id) => {
  const response = await apiClient.delete(`/lead/saved/${id}`);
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
};

export default leadApi;
