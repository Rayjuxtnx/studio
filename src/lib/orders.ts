import { type Order } from '@/lib/types';
import { subDays } from 'date-fns';

export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    date: subDays(new Date(), 1).toISOString(),
    items: [
      {
        product: {
            id: '1',
            name: 'Handwoven Kente Scarf',
            description: 'A beautiful, vibrant scarf made with traditional Kente weaving techniques from Ghana.',
            price: 3500,
            image: 'https://placehold.co/600x400.png',
            category: 'Fashion',
            sellerId: 'user_2',
            sellerName: 'Adjoa Creations',
        },
        quantity: 1,
      },
    ],
    subtotal: 3500,
    status: 'Completed',
    paymentMethod: 'virtual',
    buyerId: 'user_5',
    buyerName: 'Folake Adebayo',
  },
  {
    id: 'ORD-002',
    date: subDays(new Date(), 2).toISOString(),
    items: [
      {
        product: {
          id: '3',
          name: 'Ethiopian Coffee Beans',
          description: 'Rich and aromatic single-origin coffee beans from the Yirgacheffe region of Ethiopia.',
          price: 1800,
          image: 'https://placehold.co/600x400.png',
          category: 'Groceries',
          sellerId: 'user_3',
          sellerName: 'Yirgacheffe Gold',
        },
        quantity: 2,
      },
       {
        product: {
            id: '6',
            name: 'Moroccan Leather Babouches',
            description: 'Comfortable and stylish handmade leather slippers from Marrakech.',
            price: 4500,
            image: 'https://placehold.co/600x400.png',
            category: 'Footwear',
            sellerId: 'user_6',
            sellerName: 'Marrakech Souk',
        },
        quantity: 1,
      }
    ],
    subtotal: 8100,
    status: 'Shipped',
    paymentMethod: 'card',
    buyerId: 'user_4',
    buyerName: 'Amina Diallo',
  },
   {
    id: 'ORD-003',
    date: subDays(new Date(), 3).toISOString(),
    items: [
      {
        product: {
          id: '7',
          name: 'Rwandan Agaseke Basket',
          description: 'A traditional "peace basket" with a pointed lid, woven from natural fibers.',
          price: 3200,
          image: 'https://placehold.co/600x400.png',
          category: 'Home Decor',
          sellerId: 'user_2', // Adjoa also sells this
          sellerName: 'Adjoa Creations',
        },
        quantity: 1,
      },
    ],
    subtotal: 3200,
    status: 'Pending',
    paymentMethod: 'mobile_money',
    buyerId: 'user_5',
    buyerName: 'Folake Adebayo',
  },
];
