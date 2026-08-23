const API_BASE_URL = "http://127.0.0.1:8000/api";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get("content-type");

  let data;

  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    throw new Error(
      typeof data === "string"
        ? data
        : data?.detail || data?.message || "Something went wrong"
    );
  }

  return data;
}


// ===============================
// PRODUCTS
// ===============================

export async function getProducts() {
  return apiRequest("/products/");
}

export async function getProduct(id) {
  return apiRequest(`/products/${id}/`);
}


// ===============================
// AUTHENTICATION
// ===============================

export async function loginUser(email, password) {
  return apiRequest("/accounts/login/", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
    }),
  });
}

export async function registerUser(userData) {
  return apiRequest("/accounts/register/", {
    method: "POST",
    body: JSON.stringify(userData),
  });
}


// ===============================
// CART
// ===============================

export async function getCart() {
  return apiRequest("/cart/");
}

export async function addToCart(productId, quantity = 1) {
  return apiRequest("/cart/", {
    method: "POST",
    body: JSON.stringify({
      product: productId,
      quantity,
    }),
  });
}

export async function updateCartItem(itemId, quantity) {
  return apiRequest(`/cart/${itemId}/`, {
    method: "PATCH",
    body: JSON.stringify({
      quantity,
    }),
  });
}

export async function removeFromCart(itemId) {
  return apiRequest(`/cart/${itemId}/`, {
    method: "DELETE",
  });
}


// ===============================
// ORDERS
// ===============================

export async function getOrders() {
  return apiRequest("/orders/");
}

export async function createOrder(orderData) {
  return apiRequest("/orders/", {
    method: "POST",
    body: JSON.stringify(orderData),
  });
}


// ===============================
// DEFAULT API OBJECT
// ===============================

const api = {
  getProducts,
  getProduct,
  loginUser,
  registerUser,
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  getOrders,
  createOrder,
};

export default api;