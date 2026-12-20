
import api from "./api";

const ORDERS_URL = "orders/admin/orders/";

export const getAdminOrders = async (params = {}) => {
  const response = await api.get(ORDERS_URL, { params });
  return response.data;
};

export const getAdminOrder = async (id) => {
  const response = await api.get(`${ORDERS_URL}${id}/`);
  return response.data;
};

export const updateAdminOrder = async (id, data) => {
  const response = await api.patch(`${ORDERS_URL}${id}/`, data);
  return response.data;
};
export const getAdminShipment = async (orderId) => {
  const response = await api.get(
    `${ORDERS_URL}${orderId}/shipment/`
  );

  return response.data;
};

export const updateAdminShipment = async (orderId, data) => {
  const response = await api.patch(
    `${ORDERS_URL}${orderId}/shipment/`,
    data
  );

  return response.data;
};