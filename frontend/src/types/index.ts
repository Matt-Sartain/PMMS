// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  error?: {
    message: string;
  };
  meta?: {
    count?: number;
    note?: string;
  };
}

// Authentication Types
export interface User {
  userId: string;
  tenantId: string;
  role: 'LANDLORD' | 'TENANT' | 'ADMIN';
  name: string;
  email: string;
  phone?: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  tenantDomain?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

// Property Types
export interface Address {
  street: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
}

export interface Property {
  propertyId: string;
  tenantId: string;
  name: string;
  address: Address;
  type: 'SINGLE_FAMILY' | 'MULTI_FAMILY' | 'CONDO' | 'COMMERCIAL' | 'APARTMENT';
  description?: string;
  amenities?: string[];
  status: 'ACTIVE' | 'INACTIVE';
  metadata?: {
    units?: number;
    type?: string;
    parking?: boolean;
    yearBuilt?: number;
    laundry?: boolean;
    [key: string]: any;
  };
  createdAt: string;
  updatedAt: string;
}

// Unit Types
export interface Unit {
  unitId: string;
  propertyId: string;
  unitNumber: string;
  type: '1BR' | '2BR' | '3BR' | '4BR' | 'STUDIO' | 'OTHER';
  bedrooms: number;
  bathrooms: number;
  squareFeet?: number;
  rent: number;
  deposit: number;
  status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'UNAVAILABLE';
  amenities?: string[];
  createdAt: string;
  updatedAt: string;
}

// Lease Types
export interface Lease {
  leaseId: string;
  propertyId: string;
  unitId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  deposit: number;
  status: 'ACTIVE' | 'EXPIRED' | 'TERMINATED' | 'PENDING';
  terms?: string;
  createdAt: string;
  updatedAt: string;
}

// Work Order Types
export interface WorkOrder {
  workOrderId: string;
  propertyId: string;
  unitId?: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  category: 'PLUMBING' | 'ELECTRICAL' | 'HVAC' | 'GENERAL' | 'APPLIANCE' | 'OTHER';
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  assignedTo?: string;
  requestedBy: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  estimatedCost?: number;
  actualCost?: number;
}

// Payment Types
export interface Payment {
  paymentId: string;
  leaseId: string;
  amount: number;
  type: 'RENT' | 'DEPOSIT' | 'FEE' | 'REFUND';
  method: 'CASH' | 'CHECK' | 'ONLINE' | 'BANK_TRANSFER';
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  dueDate: string;
  paidDate?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

// Message Types
export interface MessageThread {
  threadId: string;
  subject: string;
  participants: string[];
  propertyId?: string;
  unitId?: string;
  status: 'OPEN' | 'CLOSED';
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  messageId: string;
  threadId: string;
  senderId: string;
  message: string;
  attachments?: string[];
  sentAt: string;
}

// Form Types (removed as Formik already provides these types)