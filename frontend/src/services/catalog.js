
import api from "./api";

export const getProducts = async (params = {}) => {
  const response = await api.get("catalog/products/", { params });
  return response.data;
};

export const getProduct = async (slug) => {
  const response = await api.get(`catalog/products/${slug}/`);
  return response.data;
};

export const getCategories = async () => {
  const response = await api.get("catalog/categories/");
  return response.data;
};

export const getBrands = async () => {
  const response = await api.get("catalog/brands/");
  return response.data;
};
