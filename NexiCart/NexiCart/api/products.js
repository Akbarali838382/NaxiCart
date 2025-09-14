import AxiosInstance from "./AxiosInstance";

export const getAllProduct = async () => {
  const { data } = await AxiosInstance.get('/product/get-all');
  console.log("API Response:", data); // 👀 should show products array
  return data.products || []; // ✅ correct key
};

export const getTopProduct = async () => {
  const { data } = await AxiosInstance.get('/product/top');
  return data.product;
};

// get single product
export const getProductById = async (id) => {
  const { data } = await AxiosInstance.get(`/product/${id}`);
  return data.product;
};

// create product (Admin only)
export const createProduct = async (formData, token) => {
  const { data } = await AxiosInstance.post("/product/create", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
};

// update product
export const updateProduct = async (id, formData, token) => {
  const { data } = await AxiosInstance.put(`/product/${id}`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
  return data;
};

// delete product
export const deleteProduct = async (id, token) => {
  const { data } = await AxiosInstance.delete(`/product/delete/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

// ✅ New: search with keyword and/or category
export const searchProducts = async (keyword = "", category = "") => {
  const { data } = await AxiosInstance.get(`/product/get-all`, {
    params: { keyword, category },
  });
  return data.products;
};

// add review
export const addReview = async (id, review, token) => {
  const { data } = await AxiosInstance.put(`/product/${id}/review`, review, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};