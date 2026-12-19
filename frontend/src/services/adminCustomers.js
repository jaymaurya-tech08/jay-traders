import api from "./api";

const CUSTOMERS_URL = "auth/admin/customers/";

export const getAdminCustomers = async (params = {}) => {
  const response = await api.get(CUSTOMERS_URL, { params });
  return response.data;
};

export const getAdminCustomer = async (id) => {
  const response = await api.get(`${CUSTOMERS_URL}${id}/`);
  return response.data;
};

export const updateAdminCustomerStatus = async (id, isActive) => {
  const response = await api.patch(`${CUSTOMERS_URL}${id}/`, {
    is_active: isActive,
  });

  return response.data;
};