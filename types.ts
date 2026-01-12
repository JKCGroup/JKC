export enum CostCategory {
  COGS = 'COGS', // Manufacturing, Packaging
  FULFILLMENT = 'Fulfillment', // FBA, Shipping, 3PL
  MARKETING = 'Marketing', // CPA, Platform Ads
  PLATFORM = 'Platform Fees', // Referral fees, Closing fees
  OPERATIONS = 'Operations', // Overhead allocation
}

export enum CostType {
  FIXED = 'FIXED', // Flat dollar amount
  PERCENTAGE = 'PERCENTAGE', // % of Selling Price
}

export interface CostItem {
  id: string;
  name: string;
  category: CostCategory;
  type: CostType;
  value: number;
}

export type ProductStatus = 'active' | 'archived';

export interface HistoryEntry {
  id: string;
  timestamp: string;
  user: string; // e.g., 'Admin', 'CFO'
  action: string;
  details?: string;
}

export interface PricePoint {
  date: string;
  cost: number;
  source: string; // e.g. "PO #101" or "Manual Update"
}

export interface ProductData {
  id: string;
  sku: string;
  name: string;
  sellingPrice: number;
  stockLevel: number; // Current Asset Quantity
  monthlyVolume: number; // For forecasting/velocity only
  costs: CostItem[];
  imageUrl?: string;
  status: ProductStatus;
  history: HistoryEntry[];
  priceHistory: PricePoint[]; // New: Track cost changes over time
}

export interface FinancialSnapshot {
  revenue: number;
  totalCosts: number;
  grossProfit: number;
  netMargin: number; // percentage
  breakdown: Record<CostCategory, number>;
}

export interface GlobalSettings {
  exchangeRateRMB: number;
  defaultPackagingCost: number;
  enableSST: boolean;
}

// --- Procurement Types ---

export interface Supplier {
  id: string;
  name: string;
  location: string; // e.g., "Guangzhou, CN"
  currency: 'RMB' | 'USD' | 'MYR';
  paymentTerms: string; // e.g., "30% Deposit"
  contactPerson?: string;
}

export type POStatus = 'Draft' | 'Ordered' | 'Shipped' | 'Received';

export interface POLineItem {
  sku: string;
  productName: string;
  quantity: number;
  unitPriceExFactory: number; // In Supplier Currency (e.g. RMB)
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  date: string;
  status: POStatus;
  exchangeRate: number; // Snapshot at time of order
  shippingCostMYR: number; // The "Batch" freight cost
  items: POLineItem[];
  totalAmountMYR: number; // Calculated total
  notes?: string;
}

// --- Finance / Payment Voucher Types ---

export enum PaymentMethod {
  OnlineTransfer = 'OnlineTransfer',
  Cash = 'Cash',
  DuitNow = 'DuitNow'
}

export enum FundSource {
  CompanyAccount = 'CompanyAccount',
  PettyCash = 'PettyCash',
  DirectorAdvance = 'DirectorAdvance'
}

export enum VoucherCategory {
  Inventory = 'Inventory',
  Logistics = 'Logistics',
  Marketing = 'Marketing',
  Operation = 'Operation',
  Salary = 'Salary',
  DirectorDrawings = 'DirectorDrawings'
}

export interface PaymentVoucher {
  transaction_date: string;
  payee_details: {
    name: string;
    bank_info?: string;
  };
  payment_details: {
    amount: number;
    currency: string;
    payment_method: PaymentMethod;
    fund_source: FundSource;
  };
  business_classification: {
    category: VoucherCategory;
    project_tag?: string;
    description: string;
  };
  evidence: {
    receipt_image_path: string; // Base64 string for upload
    item_photo_path: string;    // Base64 string for upload
  };
}