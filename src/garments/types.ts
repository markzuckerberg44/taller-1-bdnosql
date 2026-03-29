export interface Garment {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description: string;
  attributes: Record<string, string | string[] | number | boolean>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGarmentPayload {
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  description: string;
  attributes: Record<string, string | string[] | number | boolean>;
}

export interface UpdateGarmentPayload {
  name?: string;
  category?: string;
  price?: number;
  imageUrl?: string;
  description?: string;
  attributes?: Record<string, string | string[] | number | boolean>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
