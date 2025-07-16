
export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  'data-ai-hint'?: string;
  negotiable?: boolean;
  sellerId: string;
  sellerName: string;
  stock?: number;
  status?: 'Active' | 'Inactive' | 'Out of Stock';
  rating?: number;
  reviewCount?: number;
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Order = {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  status: 'Pending' | 'Shipped' | 'Completed' | 'Cancelled';
  paymentMethod: 'card' | 'mobile_money' | 'loan' | 'virtual';
  buyerId: string;
  buyerName: string;
};

export type UserLoan = {
  orderId: string;
  amount: number;
  dueDate: string;
  status: 'unpaid' | 'paid';
};

export type SellerCategory = 
    | 'Product Vendor'
    | 'Real Estate Agent'
    | 'Auto Dealer/Rental'
    | 'Service Provider'
    | 'Financial Provider'
    | 'Logistic Agent'
    | 'Hospitality Provider'
    | 'Construction/Repair';

export type User = {
  id:string;
  name: string;
  email: string;
  role: 'buyer' | 'seller' | 'affiliate' | 'shylock' | 'admin';
  status?: 'active' | 'frozen';
  image?: string;
  mobileNumber?: string;
  walletBalance?: number;
  virtualAccountNumber?: string;
  language?: string;
  currency?: string;
  sellerCategory?: SellerCategory;
  card?: {
    number: string;
    expiry: string;
    cvc: string;
  };
  sellerPayout?: {
    mobileMoneyNumber?: string;
    paypalEmail?: string;
    bankName?: string;
    bankAccountNumber?: string;
  };
  subscriptionEndDate?: string;
  loans?: UserLoan[];
  kyc?: {
    idType?: 'national_id' | 'passport' | 'drivers_license';
    idNumber?: string;
    documentUrl?: string;
    status?: 'unverified' | 'pending' | 'verified' | 'rejected';
  }
};
