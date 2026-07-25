export interface ModulePermissionDto {
  moduleId: number;
  moduleCode: string;
  moduleName: string;
  canRead: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface UserDto {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  roleName: string;
  roleId: number;
  accountType?: 'Employee' | 'Candidate';
  isActive: boolean;
  createdAt: string;
  employeeId?: number;
  employeeCode?: string;
  modulePermissions?: ModulePermissionDto[];
  profilePhoto?: string;
  jobTitle?: string;
  department?: string;
  mobilePhone?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  user: UserDto;
}

export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface CustomerDto {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  industry?: string;
  status: string;
  city?: string;
  state?: string;
  country?: string;
  assignedToUserName?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface OpportunityDto {
  id: number;
  title: string;
  company: string;
  contactName?: string;
  value?: number | null;
  canViewValue?: boolean;
  probability: number;
  stage: string;
  currency?: string;
  expectedCloseDate?: string;
  leadSource?: string;
  customerId?: number;
  customerName?: string;
  assignedToUserName?: string;
  isActive: boolean;
  createdAt: string;
  activityCount?: number;
  activityOverdueCount?: number;
}

export interface PurchaseOrderItemDto {
  id: number;
  itemName: string;
  description?: string;
  uom?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  receivedQty: number;
}

export interface PurchaseOrderDto {
  id: number;
  poNumber: string;
  vendorId: number;
  vendorName: string;
  amount: number;
  gstAmount: number;
  status: string;
  statusLabel: string;
  createdDate: string;
  orderDate?: string;
  expectedDeliveryDate?: string;
  requestedByUserName?: string;
  approvedByUserName?: string;
  canCurrentUserApprove?: boolean;
  items: PurchaseOrderItemDto[];
  isActive: boolean;
  createdAt: string;
}

export interface PagedPurchaseOrdersResponse {
  items: PurchaseOrderDto[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface PurchaseOrderDashboardDto {
  financialYearLabel: string;
  totalOrders: number;
  totalValue: number;
  pendingApproval: number;
  inFulfillment: number;
  received: number;
  closed: number;
  draft: number;
  ordersThisMonth: number;
  valueThisMonth: number;
}

export interface CrmDashboardKpisDto {
  openLeads: number;
  pipelineValue: number;
  weightedPipelineValue: number;
  wonValueFy: number;
  fyWonCount: number;
  fyLostCount: number;
  fyWinRatePercent: number;
  fyNewLeads: number;
  wonThisMonth: number;
  wonValueThisMonth: number;
}

export interface CrmDashboardDto {
  financialYearLabel: string;
  selectedFyStartYear: number;
  kpis: CrmDashboardKpisDto;
}

export interface DashboardStatsDto {
  totalRevenue: number;
  activeCustomers: number;
  openPurchaseOrders: number;
  pipelineValue: number;
  pendingApprovals: number;
  activeOpportunities: number;
}

export interface UpcomingTaskDto {
  id: number;
  task: string;
  type: string;
  due: string;
  priority: string;
}
