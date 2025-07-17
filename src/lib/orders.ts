import { type Order } from '@/lib/types';
import { subDays } from 'date-fns';
import { mockProducts } from './products';

export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    date: subDays(new Date(), 1).toISOString(),
    items: [{ product: mockProducts[0], quantity: 1 }],
    subtotal: 3500,
    status: 'Shipped',
    paymentMethod: 'virtual',
    buyerId: 'user_5',
    buyerName: 'Olamide Bello',
  },
  {
    id: 'ORD-002',
    date: subDays(new Date(), 3).toISOString(),
    items: [
      { product: mockProducts[2], quantity: 2 },
      { product: mockProducts[4], quantity: 1 },
    ],
    subtotal: 5800,
    status: 'Completed',
    paymentMethod: 'card',
    buyerId: 'user_1',
    buyerName: 'Juma Mwangi',
  },
  {
    id: 'ORD-003',
    date: new Date().toISOString(),
    items: [{ product: mockProducts[1], quantity: 5 }],
    subtotal: 6000,
    status: 'Pending',
    paymentMethod: 'mobile_money',
    buyerId: 'user_5',
    buyerName: 'Olamide Bello',
  },
  {
    id: 'ORD-004',
    date: subDays(new Date(), 5).toISOString(),
    items: [{ product: mockProducts[3], quantity: 1 }],
    subtotal: 8000,
    status: 'Completed',
    paymentMethod: 'loan',
    buyerId: 'user_1',
    buyerName: 'Juma Mwangi',
  },
];
