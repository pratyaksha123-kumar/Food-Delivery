export interface FoodItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  categoryId?: string;
  rating: number;
  reviews?: number;
  preparationTime: string;
  isVegetarian?: boolean;
  isSpicy?: boolean;
  isBestseller?: boolean;
  isAvailable?: boolean;
  location?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  image?: string;
  itemCount: number;
}

export interface CartItem extends FoodItem {
  quantity: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  createdAt: Date;
  deliveryAddress: {
    street: string;
    city: string;
    state?: string;
    zipCode: string;
  };
  estimatedDelivery?: string;
  notes?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
}

export interface Profile {
  id: string;
  userId: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
}
