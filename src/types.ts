export interface Product {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number; // in GHS (Ghana Cedis)
  originalPrice?: number;
  costPrice?: number;
  rating: number;
  images: string[];
  description: string;
  specifications: Record<string, string>;
  tags: string[];
  inventory: number;
  featured?: boolean;
  deal?: boolean;
  variants?: { name: string; options: string[] }[];
  reviews: ProductReview[];
  sku?: string;
  barcode?: string;
  supplier?: string;
  weight?: string;
  dimensions?: string;
  warranty?: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  faqs?: { question: string; answer: string }[];
}

export interface ProductReview {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface RepairBooking {
  id: string;
  customerName: string;
  phoneNumber: string;
  deviceType: 'Smartphone' | 'Laptop' | 'Tablet' | 'Other';
  brand: string;
  problemDescription: string;
  preferredDate: string;
  photoUrl?: string;
  status: 'Received' | 'Diagnosing' | 'Parts Ordered' | 'Repaired' | 'Ready' | 'Delivered';
  createdAt: string;
  notes?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVariant?: Record<string, string>;
}

export interface BlogPost {
  id: string;
  title: string;
  category: 'Smartphones' | 'Accessories' | 'Reviews' | 'Buying Guides' | 'Repairs' | 'Technology News';
  excerpt: string;
  content: string;
  image: string;
  author: string;
  date: string;
  readTime: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  phoneNumber?: string;
  address?: string;
  loyaltyPoints: number;
  referralCode: string;
  isAdmin?: boolean;
  createdAt?: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  phoneNumber: string;
  deliveryAddress: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    variant?: string;
  }[];
  totalAmount: number;
  discountApplied: number;
  deliveryFee: number;
  paymentMethod: 'MTN MoMo' | 'Telecel Cash' | 'AirtelTigo Money' | 'Card' | 'Bank Transfer';
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  orderStatus: 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  createdAt: string;
  trackingNumber: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minSpend?: number;
  expiryDate: string;
}
