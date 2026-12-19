
import api from "./api";

const ADMIN_PRODUCTS_URL = "catalog/admin/products/";
const ADMIN_CATEGORIES_URL = "catalog/admin/categories/";
const ADMIN_BRANDS_URL = "catalog/admin/brands/";

// Products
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
    formData
  );

  return response.data;
};

// Categories
export const getAdminCategories = async (params = {}) => {
  const response = await api.get(ADMIN_CATEGORIES_URL, { params });
  return response.data;
};

export const createAdminCategory = async (data) => {
  const response = await api.post(ADMIN_CATEGORIES_URL, data);
  return response.data;
};

export const updateAdminCategory = async (id, data) => {
  const response = await api.patch(`${ADMIN_CATEGORIES_URL}${id}/`, data);
  return response.data;
};

export const deleteAdminCategory = async (id) => {
  const response = await api.delete(`${ADMIN_CATEGORIES_URL}${id}/`);
  return response.data;
};

export const uploadCategoryImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post(
    `${ADMIN_CATEGORIES_URL}upload-image/`,
    formData
  );

  return response.data;
};

// Brands
export const getAdminBrands = async (params = {}) => {
  const response = await api.get(ADMIN_BRANDS_URL, { params });
  return response.data;
};

export const createAdminBrand = async (data) => {
  const response = await api.post(ADMIN_BRANDS_URL, data);
  return response.data;
};

export const updateAdminBrand = async (id, data) => {
  const response = await api.patch(`${ADMIN_BRANDS_URL}${id}/`, data);
  return response.data;
};

export const deleteAdminBrand = async (id) => {
  const response = await api.delete(`${ADMIN_BRANDS_URL}${id}/`);
  return response.data;
};

export const uploadBrandLogo = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await api.post(
    `${ADMIN_BRANDS_URL}upload-logo/`,
    formData
  );

  return response.data;
};
