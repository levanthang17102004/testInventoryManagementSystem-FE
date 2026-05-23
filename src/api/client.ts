const API_BASE = "";

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    let message = `Lỗi ${res.status}`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<{ status: string; database: string }>("/health"),

  dashboard: {
    departmentSpending: () =>
      request<import("../types/index.js").DashboardStats>(
        "/api/dashboard/department-spending",
      ),
  },

  departments: {
    list: () => request<import("../types/index.js").Department[]>("/api/departments"),
    create: (body: { name: string; address?: string | null }) =>
      request("/api/departments", { method: "POST", body: JSON.stringify(body) }),
    update: (id: number, body: { name?: string; address?: string | null }) =>
      request(`/api/departments/${id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    remove: (id: number) =>
      request(`/api/departments/${id}`, { method: "DELETE" }),
  },

  warehouses: {
    list: () => request<import("../types/index.js").Warehouse[]>("/api/warehouses"),
    create: (body: { name: string; location?: string | null }) =>
      request("/api/warehouses", { method: "POST", body: JSON.stringify(body) }),
    update: (id: number, body: { name?: string; location?: string | null }) =>
      request(`/api/warehouses/${id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    remove: (id: number) =>
      request(`/api/warehouses/${id}`, { method: "DELETE" }),
  },

  products: {
    list: () => request<import("../types/index.js").Product[]>("/api/products"),
    create: (body: {
      code: string;
      name: string;
      description?: string | null;
      unit: string;
    }) =>
      request("/api/products", { method: "POST", body: JSON.stringify(body) }),
    update: (
      id: number,
      body: Partial<{
        code: string;
        name: string;
        description: string | null;
        unit: string;
      }>,
    ) =>
      request(`/api/products/${id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    remove: (id: number) =>
      request(`/api/products/${id}`, { method: "DELETE" }),
  },

  receipts: {
    list: () =>
      request<import("../types/index.js").InventoryReceipt[]>(
        "/api/inventory-receipts",
      ),
    get: (id: number) =>
      request<import("../types/index.js").InventoryReceipt>(
        `/api/inventory-receipts/${id}`,
      ),
    previewNumber: (date: string) =>
      request<{ receipt_no: string; receipt_date: string }>(
        `/api/inventory-receipts/next-number?date=${encodeURIComponent(date)}`,
      ),
    create: (body: import("../types/index.js").ReceiptFormInput) =>
      request("/api/inventory-receipts", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    update: (id: number, body: import("../types/index.js").ReceiptFormInput) =>
      request(`/api/inventory-receipts/${id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    remove: (id: number) =>
      request(`/api/inventory-receipts/${id}`, { method: "DELETE" }),
  },
};

export function formatMoney(value: string | number): string {
  const n = typeof value === "string" ? Number(value) : value;
  return new Intl.NumberFormat("vi-VN").format(n);
}

export function formatDate(value: string): string {
  if (!value) return "";
  return value.slice(0, 10);
}
