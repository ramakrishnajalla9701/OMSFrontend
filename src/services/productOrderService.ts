import api from './api';

export interface ProductOrder {
  id: number;
  poNumber: string;
  poDate: string;
  poCompletionDate: string;
  customerName: string;
  address: string;
  assignedToUserId?: number;
  assignedToUserName?: string;
  productName: string;
  orderQuantityMeters: number;
  costPerMeterPO: number;
  costPerMeterProduction: number;
  totalPOValue: number;
  totalProductionValue: number;
  currentStatus: string;
  metersDelivered: number;
  metersToBeDelivered: number;
  amountReceived: number;
  amountToBeReceived: number;
  pendingPayments: number;
  comments: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateProductOrderRequest {
  poNumber: string;
  poDate: string;
  poCompletionDate: string;
  customerName: string;
  address: string;
  assignedToUserId?: number;
  productName: string;
  orderQuantityMeters: number;
  costPerMeterPO: number;
  costPerMeterProduction: number;
  currentStatus: string;
  comments: string;
}

export interface UpdateProductOrderRequest {
  poNumber?: string;
  poDate?: string;
  poCompletionDate?: string;
  customerName?: string;
  address?: string;
  assignedToUserId?: number;
  productName?: string;
  orderQuantityMeters?: number;
  costPerMeterPO?: number;
  costPerMeterProduction?: number;
  metersDelivered?: number;
  amountReceived?: number;
  currentStatus?: string;
  comments?: string;
}

export interface OrderStatistics {
  totalOrderValue: number;
  totalProductionCost: number;
  totalProfit: number;
  totalAmountReceived: number;
  totalAmountPending: number;
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  profitMarginPercentage: number;
}

export interface MonthlyRevenue {
  month: number;
  year: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
}

export const productOrderService = {
  getAllOrders: async (): Promise<ProductOrder[]> => {
    const response = await api.get('/productorders');
    return response.data;
  },

  getOrderById: async (id: number): Promise<ProductOrder> => {
    const response = await api.get(`/productorders/${id}`);
    return response.data;
  },

  createOrder: async (data: CreateProductOrderRequest): Promise<ProductOrder> => {
    const response = await api.post('/productorders', data);
    return response.data;
  },

  updateOrder: async (id: number, data: UpdateProductOrderRequest): Promise<ProductOrder> => {
    const response = await api.put(`/productorders/${id}`, data);
    return response.data;
  },

  deleteOrder: async (id: number): Promise<void> => {
    await api.delete(`/productorders/${id}`);
  },

  getOrdersByStatus: async (status: string): Promise<ProductOrder[]> => {
    const response = await api.get(`/productorders/by-status/${status}`);
    return response.data;
  },

  getOrdersByUser: async (userId: number): Promise<ProductOrder[]> => {
    const response = await api.get(`/productorders/by-user/${userId}`);
    return response.data;
  },

  getStatistics: async (): Promise<OrderStatistics> => {
    const response = await api.get('/productorders/stats/overview');
    return response.data;
  },

  getMonthlyRevenue: async (): Promise<MonthlyRevenue[]> => {
    const response = await api.get('/productorders/stats/monthly');
    return response.data;
  },
};
