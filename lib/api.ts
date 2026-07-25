import Constants from 'expo-constants';
import { sessionStorage } from './storage';
import type {
  CrmDashboardDto,
  CustomerDto,
  DashboardStatsDto,
  LoginResponse,
  OpportunityDto,
  PagedPurchaseOrdersResponse,
  PurchaseOrderDashboardDto,
  PurchaseOrderDto,
  RefreshTokenResponse,
  UpcomingTaskDto,
  UserDto,
} from './types';

type Extra = {
  apiBaseUrl?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

/** Matches web defaults: local API or production hub. */
export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ||
  extra.apiBaseUrl?.trim() ||
  (__DEV__ ? 'http://localhost:5000/api' : 'https://nekipayhub.com/NexionCRMAPI/api')
).replace(/\/+$/, '');

class ApiClient {
  private refreshPromise: Promise<'ok' | 'invalid' | 'transient'> | null = null;
  private onUnauthorized: (() => void) | null = null;

  setUnauthorizedHandler(handler: (() => void) | null) {
    this.onUnauthorized = handler;
  }

  private async parseError(response: Response): Promise<string> {
    let message = response.statusText || `HTTP ${response.status}`;
    try {
      const error = await response.json();
      message =
        error.message ||
        error.title ||
        (typeof error.detail === 'string' ? error.detail : '') ||
        error.error ||
        message;
    } catch {
      // keep status text
    }
    return message;
  }

  private async refreshSession(): Promise<'ok' | 'invalid' | 'transient'> {
    if (this.refreshPromise) return this.refreshPromise;

    this.refreshPromise = (async () => {
      const refreshToken = await sessionStorage.getRefreshToken();
      if (!refreshToken) return 'invalid';

      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });

        if (response.status === 401 || response.status === 403) {
          return 'invalid';
        }
        if (!response.ok) {
          return 'transient';
        }

        const data = (await response.json()) as RefreshTokenResponse;
        const user = await sessionStorage.getUser();
        if (!user) return 'invalid';

        await sessionStorage.saveSession({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresAt: data.expiresAt,
          user,
        });
        return 'ok';
      } catch {
        return 'transient';
      }
    })();

    try {
      return await this.refreshPromise;
    } finally {
      this.refreshPromise = null;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    auth: 'default' | 'skip' = 'default',
    didRetry = false
  ): Promise<T> {
    const headers = new Headers(options.headers);
    if (!headers.has('Content-Type') && options.body) {
      headers.set('Content-Type', 'application/json');
    }

    if (auth === 'default') {
      const token = await sessionStorage.getAccessToken();
      if (token) headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && auth === 'default' && !didRetry) {
      const refreshResult = await this.refreshSession();
      if (refreshResult === 'ok') {
        return this.request<T>(endpoint, options, auth, true);
      }
      if (refreshResult === 'invalid') {
        await sessionStorage.clear();
        this.onUnauthorized?.();
      }
      throw new Error('Session expired. Please sign in again.');
    }

    if (!response.ok) {
      throw new Error(await this.parseError(response));
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    return this.request<LoginResponse>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
      'skip'
    );
  }

  async getProfile(): Promise<UserDto> {
    const me = await this.request<{
      user: UserDto;
      modulePermissions?: UserDto['modulePermissions'];
      employee?: {
        designation?: string;
        department?: string;
        phoneNumber?: string;
      };
    }>('/profile/me');

    const cached = await sessionStorage.getUser();
    return {
      ...cached,
      ...me.user,
      modulePermissions: me.modulePermissions ?? me.user.modulePermissions ?? cached?.modulePermissions,
      jobTitle: me.user.jobTitle || me.employee?.designation || cached?.jobTitle,
      department: me.user.department || me.employee?.department || cached?.department,
      mobilePhone: me.user.mobilePhone || me.employee?.phoneNumber || cached?.mobilePhone,
    };
  }

  async revoke(): Promise<void> {
    const refreshToken = await sessionStorage.getRefreshToken();
    if (!refreshToken) return;
    try {
      await this.request<void>('/auth/revoke', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // best-effort logout
    }
  }

  async getDashboardStats(): Promise<DashboardStatsDto> {
    return this.request<DashboardStatsDto>('/dashboard/stats');
  }

  async getUpcomingTasks(): Promise<UpcomingTaskDto[]> {
    return this.request<UpcomingTaskDto[]>('/dashboard/upcoming-tasks');
  }

  async getCrmDashboard(): Promise<CrmDashboardDto> {
    return this.request<CrmDashboardDto>('/dashboard/crm');
  }

  async getCustomers(search?: string): Promise<CustomerDto[]> {
    const params = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return this.request<CustomerDto[]>(`/customers${params}`);
  }

  async getCustomer(id: number): Promise<CustomerDto> {
    return this.request<CustomerDto>(`/customers/${id}`);
  }

  async getOpportunities(search?: string): Promise<OpportunityDto[]> {
    const params = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    return this.request<OpportunityDto[]>(`/opportunities${params}`);
  }

  async getOpportunity(id: number): Promise<OpportunityDto> {
    return this.request<OpportunityDto>(`/opportunities/${id}`);
  }

  async getPurchaseOrderDashboard(): Promise<PurchaseOrderDashboardDto> {
    return this.request<PurchaseOrderDashboardDto>('/purchaseorders/dashboard');
  }

  async getPurchaseOrders(params?: {
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<PagedPurchaseOrdersResponse> {
    const sp = new URLSearchParams();
    if (params?.search?.trim()) sp.set('search', params.search.trim());
    if (params?.page) sp.set('page', String(params.page));
    if (params?.pageSize) sp.set('pageSize', String(params.pageSize));
    const qs = sp.toString();
    return this.request<PagedPurchaseOrdersResponse>(`/purchaseorders${qs ? `?${qs}` : ''}`);
  }

  async getPurchaseOrder(id: number): Promise<PurchaseOrderDto> {
    return this.request<PurchaseOrderDto>(`/purchaseorders/${id}`);
  }
}

export const api = new ApiClient();

export function hasModuleAccess(
  user: UserDto | null | undefined,
  moduleCode: 'CRM' | 'PO'
): boolean {
  const perms = user?.modulePermissions;
  if (!perms?.length) return true;
  return perms.some((p) => p.moduleCode === moduleCode && p.canRead);
}

export function displayName(user: UserDto | null | undefined): string {
  if (!user) return 'User';
  const name = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return name || user.email;
}

export function formatCurrency(value?: number | null, currency = 'INR'): string {
  if (value == null || Number.isNaN(value)) return '—';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `${currency} ${Math.round(value).toLocaleString('en-IN')}`;
  }
}

export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
