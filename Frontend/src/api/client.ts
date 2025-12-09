const API_BASE_URL = "http://localhost:8000/api";

export interface User {
  id: number;
  email: string;
  phone: string;
  first_name?: string;
  last_name?: string;
  role: "customer" | "seller" | "admin";
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export async function apiRequest<T>(
  path: string,
  options: {
    method?: HttpMethod;
    body?: unknown;
    accessToken?: string | null;
  } = {}
): Promise<T> {
  const { method = "GET", body, accessToken } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `Request failed with ${res.status}`);
  }

  // Some endpoints (e.g., logout 205) may not return JSON
  const contentType = res.headers.get("Content-Type");
  if (contentType && contentType.includes("application/json")) {
    return (await res.json()) as T;
  }
  // @ts-expect-error: caller should ignore non-JSON responses
  return undefined;
}

export const authApi = {
  async registerCustomer(payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    phone: string;
  }) {
    return apiRequest<{ user: User; message: string }>(`/users/register/`, {
      method: "POST",
      body: payload,
    });
  },
  async registerSeller(payload: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    phone: string;
  }) {
    return apiRequest<{ user: User; message: string }>(
      `/users/seller/register/`,
      {
        method: "POST",
        body: payload,
      }
    );
  },
  async login(path: "/users/login/" | "/users/seller/login/", payload: {
    email: string;
    password: string;
  }) {
    return apiRequest<{
      access: string;
      refresh: string;
      user: User;
    }>(path, {
      method: "POST",
      body: payload,
    });
  },
  async me(accessToken: string) {
    return apiRequest<User>(`/users/me/`, {
      accessToken,
    });
  },
  async logout(accessToken: string, refresh: string) {
    return apiRequest<{ detail?: string; error?: string }>(`/users/logout/`, {
      method: "POST",
      body: { refresh },
      accessToken,
    });
  },
};

export const productsApi = {
  async list(accessToken: string | null) {
    return apiRequest<Array<{ id: number; name: string; description: string; price: string; stock: number; is_active: boolean }>>(
      `/products/`,
      { accessToken }
    );
  },
  async create(accessToken: string, payload: {
    name: string;
    description: string;
    price: string;
    stock: number;
  }) {
    return apiRequest(`/products/`, {
      method: "POST",
      body: payload,
      accessToken,
    });
  },
};

export const cartApi = {
  async list(accessToken: string) {
    return apiRequest<Array<{ id: number; product: number; quantity: number }>>(
      `/cart/`,
      { accessToken }
    );
  },
  async add(accessToken: string, payload: { product: number; quantity: number }) {
    return apiRequest(`/cart/`, {
      method: "POST",
      body: payload,
      accessToken,
    });
  },
};

export const ordersApi = {
  async list(accessToken: string) {
    return apiRequest<
      Array<{
        id: number;
        status: string;
        total_amount: string;
        items: Array<{ id: number; product: number; product_name: string; quantity: number; unit_price: string }>;
      }>
    >(`/orders/`, {
      accessToken,
    });
  },
  async checkout(accessToken: string) {
    return apiRequest(`/orders/checkout/`, {
      method: "POST",
      body: {},
      accessToken,
    });
  },
};
