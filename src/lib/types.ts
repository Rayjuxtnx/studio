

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
  sellerImage?: string; // Added to link product with seller avatar
  stock?: number;
  status?: 'Active' | 'Inactive' | 'Out of Stock' | 'Pending' | 'Rejected';
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  createdAt?: string; // Added for tracking new products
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
  repaymentDate?: string;
};

export type Message = {
    id: string;
    senderId: string;
    text: string;
    timestamp: string;
}

export type Conversation = {
    id: string;
    participant: Pick<User, 'id' | 'name' | 'image'>;
    messages: Message[];
    lastMessage: Message;
};

export type AllianceMember = {
    userId: string;
    role: 'Founder' | 'Moderator' | 'Contributor';
}

export type Alliance = {
    id: string;
    name: string;
    description: string;
    image?: string;
    members: AllianceMember[];
}


export type SellerCategory =
  | 'Product Vendor'
  | 'Real Estate Agent'
  | 'Auto Dealer/Rental'
  | 'Service Provider'
  | 'Financial Provider'
  | 'Logistic Agent'
  | 'Hospitality Provider'
  | 'Construction/Repair';


export type UserRole = 
    | 'buyer' 
    | 'seller' 
    | 'affiliate' 
    | 'shylock' 
    | 'admin';

export type User = {
  id:string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'frozen';
  image?: string;
  bio?: string;
  businessName?: string;
  location?: string;
  contactEmail?: string;
  website?: string;
  mobileNumber?: string;
  walletBalance?: number;
  virtualAccountNumber?: string;
  language?: string;
  currency?: string;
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
  sellerCategory?: SellerCategory;
  subscriptionEndDate?: string;
  adSubscriptionEndDate?: string;
  loans?: UserLoan[];
  kyc?: {
    idType?: 'national_id' | 'passport' | 'drivers_license';
    idNumber?: string;
    documentUrl?: string;
    status?: 'unverified' | 'pending' | 'verified' | 'rejected';
    businessName?: string;
    businessLocation?: string;
    businessDetails?: string;
    businessStatus?: 'unverified' | 'pending' | 'verified' | 'rejected';
    affiliateStatus?: 'unverified' | 'pending' | 'verified' | 'rejected';
    shylockStatus?: 'unverified' | 'pending' | 'verified' | 'rejected';
  };
  messages?: Conversation[];
  alliances?: Alliance[];
  loginAttempts?: number;
  accountLockedUntil?: string;
  lastIpAddress?: string;
  followedCategories?: string[];
  followers?: string[];
  following?: string[];
};

// New type for services
export type Service = {
  id: string;
  title: string;
  description: string;
  category: string;
  pricingModel: 'fixed' | 'hourly' | 'project';
  price: number;
  providerId: string;
  providerName: string;
  image: string;
  status: 'Active' | 'Pending' | 'Rejected';
  createdAt: string;
};

// New type for reports
export type Report = {
  id: string;
  type: 'Order' | 'Listing' | 'User' | 'Message';
  reason: string;
  details?: string;
  date: string;
  status: 'Pending' | 'Resolved';
  
  reporterId: string;
  reporterName: string;
  
  targetId: string;
  targetName: string;
  targetImage?: string;

  // Optional hydrated data
  order?: Order;
  product?: Product;
  reporter?: User;
  reportedUser?: User;
};

// New type for public requests
export type PublicRequest = {
  id: string;
  requester: Pick<User, 'id' | 'name' | 'image'>;
  title: string;
  description: string;
  category: 'Product' | 'Service' | 'Accommodation';
  location: string;
  timeline?: string;
  budget?: number;
  attachments?: File[];
  createdAt: string;
};

// New type for Transactions
export type Transaction = {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  type: 'Top-up' | 'Withdrawal' | 'Purchase' | 'Transfer';
  status: 'Pending' | 'Completed' | 'Failed';
  method: string;
  date: string;
  recipientId?: string;
  recipientName?: string;
};
