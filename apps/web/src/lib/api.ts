import { API_URL } from '@ipad-app/config';

export interface User {
  id: string;
  email: string;
  role: 'viewer' | 'operator' | 'admin';
}

export interface Device {
  id: string;
  rgCode: string;
  type: string;
  generation: number;
  grading: string;
  storage: string;
  managementStatus: string;
  supplier: string;
  damageCodes: string[];
  createdAt: string;
  updatedAt: string;
}

export interface OptionCategory {
  id: string;
  name: string;
  displayName: string;
  options: Option[];
}

export interface Option {
  id: string;
  value: string;
  label: string | null;
  active: boolean;
  sortOrder: number;
}

export interface DamageCode {
  id: string;
  code: string;
  name: string | null;
  active: boolean;
  sortOrder: number;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor() {
    // Determine API URL dynamically in browser
    if (typeof window !== 'undefined') {
      // Use same hostname as frontend, but with API port
      const host = window.location.hostname;
      const protocol = window.location.protocol;
      this.baseUrl = `${protocol}//${host}:3001`;
    } else {
      // Server-side: use environment variable or fallback
      this.baseUrl = API_URL;
    }
    
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  }

  // Auth
  async login(email: string, password: string) {
    const result = await this.request<{ access_token: string; user: User }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
    );
    this.setToken(result.access_token);
    return result;
  }

  // Devices
  async getDevice(rgCode: string): Promise<Device> {
    return this.request<Device>(`/devices/${rgCode}`);
  }

  async createDevice(data: {
    rgCode: string;
    type: string;
    generation: number;
    grading: string;
    storage: string;
    managementStatus: string;
    supplier: string;
    damageCodes?: string[];
  }): Promise<Device> {
    return this.request<Device>('/devices', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateDevice(
    rgCode: string,
    data: Partial<{
      type: string;
      generation: number;
      grading: string;
      storage: string;
      managementStatus: string;
      supplier: string;
      damageCodes: string[];
    }>,
  ): Promise<Device> {
    return this.request<Device>(`/devices/${rgCode}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async logPrint(rgCode: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/devices/${rgCode}/print`, {
      method: 'POST',
    });
  }

  // Options
  async getOptions(): Promise<OptionCategory[]> {
    return this.request<OptionCategory[]>('/options');
  }

  async getCategory(category: string): Promise<OptionCategory> {
    return this.request<OptionCategory>(`/options/${category}`);
  }

  async createOption(
    category: string,
    data: { value: string; label?: string; active?: boolean; sortOrder?: number },
  ): Promise<Option> {
    return this.request<Option>(`/options/${category}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateOption(
    category: string,
    id: string,
    data: Partial<{ value: string; label?: string; active?: boolean; sortOrder?: number }>,
  ): Promise<Option> {
    return this.request<Option>(`/options/${category}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteOption(category: string, id: string): Promise<void> {
    return this.request<void>(`/options/${category}/${id}`, {
      method: 'DELETE',
    });
  }

  async getDamageCodes(): Promise<DamageCode[]> {
    return this.request<DamageCode[]>('/options/damage-codes');
  }

  async createDamageCode(data: {
    code: string;
    name?: string;
    active?: boolean;
    sortOrder?: number;
  }): Promise<DamageCode> {
    return this.request<DamageCode>('/options/damage-codes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateDamageCode(
    id: string,
    data: Partial<{ name?: string; active?: boolean; sortOrder?: number }>,
  ): Promise<DamageCode> {
    return this.request<DamageCode>(`/options/damage-codes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteDamageCode(id: string): Promise<void> {
    return this.request<void>(`/options/damage-codes/${id}`, {
      method: 'DELETE',
    });
  }

  // Users
  async getUsers(): Promise<User[]> {
    return this.request<User[]>('/users');
  }

  async getUser(id: string): Promise<User> {
    return this.request<User>(`/users/${id}`);
  }

  async createUser(data: {
    email: string;
    password: string;
    role: 'viewer' | 'operator' | 'admin';
  }): Promise<User> {
    return this.request<User>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(
    id: string,
    data: Partial<{ email: string; password: string; role: 'viewer' | 'operator' | 'admin' }>,
  ): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id: string): Promise<void> {
    return this.request<void>(`/users/${id}`, {
      method: 'DELETE',
    });
  }
}

export const api = new ApiClient();

