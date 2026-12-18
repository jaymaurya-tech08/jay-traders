
import api from "./api";

const ADMIN_PRODUCTS_URL = "catalog/admin/products/";

export const getAdminProducts = async (params = {}) => {
  const response = await api.get(ADMIN_PRODUCTS_URL, { params });
  return response.data;
};

export const getAdminProduct = async (id) => {
  const response = await api.get(`${ADMIN_PRODUCTS_URL}${id}/`);
  return response.data;
};

export const createAdminProduct = async (data) => {
  const response = await api.post(ADMIN_PRODUCTS_URL, data);
  return response.data;
};

export const updateAdminProduct = async (id, data) => {
  const response = await api.put(`${ADMIN_PRODUCTS_URL}${id}/`, data);
  return response.data;
};

export const deleteAdminProduct = async (id) => {
  const response = await api.delete(`${ADMIN_PRODUCTS_URL}${id}/`);
  return response.data;
};

export const uploadProductImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post(
    `${ADMIN_PRODUCTS_URL}upload-image/`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};
