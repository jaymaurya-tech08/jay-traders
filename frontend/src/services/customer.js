import api from "./api";

export async function getAddresses() {
  const response = await api.get("auth/addresses/");
  return response.data;
}

export async function createAddress(data) {
  const response = await api.post("auth/addresses/", data);
  return response.data;
}

export async function updateAddress(id, data) {
  const response = await api.patch(`auth/addresses/${id}/`, data);
  return response.data;
}

export async function deleteAddress(id) {
  const response = await api.delete(`auth/addresses/${id}/`);
  return response.data;
}

export async function setDefaultAddress(id) {
  const response = await api.post(
    `auth/addresses/${id}/set-default/`
  );

  return response.data;
}