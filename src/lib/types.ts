


export type Notification = {
    type: 'like' | 'comment' | 'order' | 'system' | 'warning' | 'review';
    message: string;
    createdAt: string;
    isRead: boolean;
};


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
  videoUrl?: string;
  isAd?: boolean;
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
  lenderId: string;
  borrowerId: string;
  amount: number;
  interestRate: number; // The rate at which the loan was given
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

export type LendingPackage = {
    id: string;
    lenderId: string;
    lenderName: string;
    lenderImage?: string;
    packageName: string;
    minAmount: number;
    maxAmount: number;
    interestRate: number;
    repaymentPeriodDays: number;
    description?: string;
    createdAt: string;
};

export type LoanRequest = {
    id: string;
    borrowerId: string;
    borrowerName: string;
    borrowerImage?: string;
    lenderId: string;
    packageId: string;
    packageName: string;
    requestedAmount: number;
    repaymentPeriodDays: number;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: string;
};

export type PostComment = {
    userId: string;
    userName: string;
    userImage?: string;
    text: string;
    createdAt: string;
};

export type PostLike = {
    userId: string;
    userName: string;
    createdAt: string;
};

export type Post = {
    id: string;
    authorId: string;
    authorName: string;
    authorImage?: string;
    text: string;
    imageUrl?: string;
    videoUrl?: string;
    createdAt: string;
    likes: PostLike[];
    comments: PostComment[];
};


export type User = {
  id:string;
  name: string;
  email: string;
  role: UserRole;
  status: 'active' | 'frozen';
  image?: string;
  profile_banner?: string; // Corresponds to profileBanner
  bio?: string;
  business_name?: string; // Corresponds to businessName
  location?: string;
  contact_email?: string; // Corresponds to contactEmail
  website?: string;
  business_catalog?: string[]; // Corresponds to businessCatalog
  mobile_number?: string; // Corresponds to mobileNumber
  wallet_balance?: number; // Corresponds to walletBalance
  virtual_account_number?: string; // Corresponds to virtualAccountNumber
  language?: string;
  currency?: string;
  created_at?: string; // Corresponds to createdAt
  card?: {
    number: string;
    expiry: string;
    cvc: string;
  };
  seller_payout?: { // Corresponds to sellerPayout
    mobileMoneyNumber?: string;
    paypalEmail?: string;
    bankName?: string;
    bankAccountNumber?: string;
  };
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
  subscription_end_date?: string; // Corresponds to subscriptionEndDate
  ad_subscription_end_date?: string; // Corresponds to adSubscriptionEndDate
  login_attempts?: number; // Corresponds to loginAttempts
  account_locked_until?: string; // Corresponds to accountLockedUntil
  last_ip_address?: string; // Corresponds to lastIpAddress
  followed_categories?: string[]; // Corresponds to followedCategories
  following?: string[];
  followers?: string[];
  posts?: Post[];
  lending_packages?: LendingPackage[]; // Corresponds to lendingPackages
  loans?: UserLoan[];
  notifications?: Notification[];
  seller_category?: SellerCategory;
};

export type PublicRequest = {
  id: string;
  requester: {
    id: string;
    name: string;
    image?: string;
  };
  title: string;
  description: string;
  category: 'Product' | 'Service' | 'Accommodation';
  location: string;
  budget?: number;
  timeline?: string;
  attachments?: File[];
  createdAt: string;
};

export type Report = {
  id: string;
  type: 'User' | 'Product' | 'Order' | 'Message';
  reason: string;
  details?: string;
  reporterId: string;
  reporterName: string;
  targetId: string;
  targetName: string;
  targetImage?: string;
  date: string;
  status: 'Pending' | 'Resolved';
  reporter?: User;
  reportedUser?: User;
  order?: Order;
};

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
