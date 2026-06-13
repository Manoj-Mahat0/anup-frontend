const API_BASE = '/api';

function getToken(): string | null {
  return localStorage.getItem('token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }
  if (res.status === 204) return {} as T;
  return res.json();
}

export const api = {
  login: (username: string, password: string) =>
    request<{ access_token: string; role: string; full_name: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  getMe: () => request<{ username: string; role: string; full_name: string }>('/auth/me'),

  getDashboardStats: () =>
    request<{
      total_products: number;
      total_categories: number;
      low_stock_items: number;
      total_stock_value: number;
    }>('/dashboard/stats'),

  getCategories: () => request<Category[]>('/categories/'),
  createCategory: (data: Partial<Category>) =>
    request<Category>('/categories/', { method: 'POST', body: JSON.stringify(data) }),
  updateCategory: (id: number, data: Partial<Category>) =>
    request<Category>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteCategory: (id: number) =>
    request(`/categories/${id}`, { method: 'DELETE' }),

  getUnits: () => request<Unit[]>('/units/'),
  createUnit: (data: Partial<Unit>) =>
    request<Unit>('/units/', { method: 'POST', body: JSON.stringify(data) }),
  updateUnit: (id: number, data: Partial<Unit>) =>
    request<Unit>(`/units/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteUnit: (id: number) => request(`/units/${id}`, { method: 'DELETE' }),

  getTags: () => request<Tag[]>('/tags/'),
  createTag: (data: Partial<Tag>) =>
    request<Tag>('/tags/', { method: 'POST', body: JSON.stringify(data) }),
  updateTag: (id: number, data: Partial<Tag>) =>
    request<Tag>(`/tags/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTag: (id: number) => request(`/tags/${id}`, { method: 'DELETE' }),

  getProducts: () => request<Product[]>('/products/'),
  createProduct: (data: Partial<Product>) =>
    request<Product>('/products/', { method: 'POST', body: JSON.stringify(data) }),
  updateProduct: (id: number, data: Partial<Product>) =>
    request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProduct: (id: number) => request(`/products/${id}`, { method: 'DELETE' }),

  getStock: () => request<StockItem[]>('/stock/'),
  updateStock: (id: number, data: Partial<StockItem>) =>
    request<StockItem>(`/stock/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  createStockTransaction: (data: StockTransaction) =>
    request('/stock/transactions', { method: 'POST', body: JSON.stringify(data) }),
  getStockTransactions: () => request<StockTransactionRecord[]>('/stock/transactions'),

  getBillFormats: () => request<BillFormat[]>('/bill-formats/'),
  createBillFormat: (data: Partial<BillFormat>) =>
    request<BillFormat>('/bill-formats/', { method: 'POST', body: JSON.stringify(data) }),
  updateBillFormat: (id: number, data: Partial<BillFormat>) =>
    request<BillFormat>(`/bill-formats/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteBillFormat: (id: number) => request(`/bill-formats/${id}`, { method: 'DELETE' }),

  getPaymentModes: () => request<PaymentMode[]>('/payment-modes/'),
  createPaymentMode: (data: Partial<PaymentMode>) =>
    request<PaymentMode>('/payment-modes/', { method: 'POST', body: JSON.stringify(data) }),
  updatePaymentMode: (id: number, data: Partial<PaymentMode>) =>
    request<PaymentMode>(`/payment-modes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deletePaymentMode: (id: number) => request(`/payment-modes/${id}`, { method: 'DELETE' }),

  getCompany: () => request<Company | null>('/company/'),
  updateCompany: (data: Partial<Company>) =>
    request<Company>('/company/', { method: 'PUT', body: JSON.stringify(data) }),

  getDiscountTaxes: () => request<DiscountTax[]>('/discount-taxes/'),
  createDiscountTax: (data: Partial<DiscountTax>) =>
    request<DiscountTax>('/discount-taxes/', { method: 'POST', body: JSON.stringify(data) }),
  updateDiscountTax: (id: number, data: Partial<DiscountTax>) =>
    request<DiscountTax>(`/discount-taxes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteDiscountTax: (id: number) => request(`/discount-taxes/${id}`, { method: 'DELETE' }),
};

export interface Category {
  id: number;
  name: string;
  description?: string;
  is_active: number;
}

export interface Unit {
  id: number;
  name: string;
  short_name: string;
  is_active: number;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
  is_active: number;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode?: string;
  category_id: number;
  unit_id: number;
  category_name?: string;
  unit_name?: string;
  purchase_price: number;
  selling_price: number;
  description?: string;
  is_active: number;
  tag_ids: number[];
}

export interface StockItem {
  id: number;
  product_id: number;
  product_name?: string;
  sku?: string;
  quantity: number;
  min_stock_level: number;
  location: string;
  is_low_stock: boolean;
}

export interface StockTransaction {
  product_id: number;
  transaction_type: 'in' | 'out';
  quantity: number;
  notes?: string;
}

export interface StockTransactionRecord extends StockTransaction {
  id: number;
  product_name?: string;
  created_at: string;
}

export interface BillFormat {
  id: number;
  name: string;
  header_text?: string;
  footer_text?: string;
  show_logo: number;
  show_tax: number;
  show_discount: number;
  paper_size: string;
  is_default: number;
}

export interface PaymentMode {
  id: number;
  name: string;
  description?: string;
  is_active: number;
}

export interface Company {
  id: number;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  gstin?: string;
  logo_url?: string;
  website?: string;
}

export interface DiscountTax {
  id: number;
  name: string;
  type: 'discount' | 'tax';
  value: number;
  value_type: 'percentage' | 'fixed';
  is_active: number;
}
