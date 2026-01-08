import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Order, OrderItem } from "@/types/food";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

interface DeliveryAddress {
  street: string;
  city: string;
  state?: string;
  zipCode: string;
}

interface OrderRow {
  id: string;
  user_id: string;
  status: string;
  subtotal: number;
  delivery_fee: number | null;
  tax: number;
  total: number;
  delivery_address: DeliveryAddress | null;
  payment_method: string | null;
  notes: string | null;
  estimated_delivery: string | null;
  created_at: string;
}

interface OrderItemRow {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  name: string;
  price: number;
  quantity: number;
  menu_items?: { image: string | null } | null;
}

const mapToOrder = (order: OrderRow, items: OrderItemRow[]): Order => ({
  id: order.id,
  items: items.map((item): OrderItem => ({
    id: item.id,
    name: item.name,
    price: Number(item.price),
    quantity: item.quantity,
    image: item.menu_items?.image || "/placeholder.svg",
  })),
  subtotal: Number(order.subtotal),
  deliveryFee: Number(order.delivery_fee) || 0,
  tax: Number(order.tax),
  total: Number(order.total),
  status: order.status as OrderStatus,
  createdAt: new Date(order.created_at),
  deliveryAddress: order.delivery_address || { street: "", city: "", zipCode: "" },
  estimatedDelivery: order.estimated_delivery || undefined,
  notes: order.notes || undefined,
});

// Hook for real-time order updates
export const useRealtimeOrders = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Order updated:', payload);
          
          // Show toast notification for status changes
          const newStatus = payload.new.status as string;
          const statusLabels: Record<string, string> = {
            confirmed: 'Your order has been confirmed!',
            preparing: 'Your order is being prepared!',
            out_for_delivery: 'Your order is on the way!',
            delivered: 'Your order has been delivered!',
            cancelled: 'Your order has been cancelled.',
          };
          
          if (statusLabels[newStatus]) {
            toast({
              title: 'Order Update',
              description: statusLabels[newStatus],
            });
          }

          // Invalidate orders query to refetch
          queryClient.invalidateQueries({ queryKey: ['orders', user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);
};

export const useUserOrders = () => {
  const { user } = useAuth();

  // Subscribe to real-time updates
  useRealtimeOrders();

  return useQuery({
    queryKey: ["orders", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      const orderIds = orders.map((o) => o.id);
      
      if (orderIds.length === 0) return [];

      const { data: items, error: itemsError } = await supabase
        .from("order_items")
        .select("*, menu_items(image)")
        .in("order_id", orderIds);

      if (itemsError) throw itemsError;

      const typedOrders = orders as unknown as OrderRow[];
      return typedOrders.map((order) => {
        const orderItems = (items || []).filter((item) => item.order_id === order.id);
        return mapToOrder(order, orderItems as OrderItemRow[]);
      });
    },
    enabled: !!user,
  });
};

export const useAllOrders = () => {
  const queryClient = useQueryClient();

  // Real-time for admin
  useEffect(() => {
    const channel = supabase
      .channel('all-orders-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        (payload) => {
          console.log('Order change:', payload);
          queryClient.invalidateQueries({ queryKey: ['all-orders'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  return useQuery({
    queryKey: ["all-orders"],
    queryFn: async () => {
      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      const orderIds = orders.map((o) => o.id);
      
      if (orderIds.length === 0) return [];

      const { data: items, error: itemsError } = await supabase
        .from("order_items")
        .select("*, menu_items(image)")
        .in("order_id", orderIds);

      if (itemsError) throw itemsError;

      const typedOrders = orders as unknown as OrderRow[];
      return typedOrders.map((order) => {
        const orderItems = (items || []).filter((item) => item.order_id === order.id);
        return mapToOrder(order, orderItems as OrderItemRow[]);
      });
    },
  });
};

interface CreateOrderData {
  items: { menuItemId: string; name: string; price: number; quantity: number }[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  deliveryAddress: { street: string; city: string; state?: string; zipCode: string };
  notes?: string;
}

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: CreateOrderData) => {
      if (!user) throw new Error("Must be logged in to create order");

      const estimatedDelivery = new Date();
      estimatedDelivery.setMinutes(estimatedDelivery.getMinutes() + 45);

      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          subtotal: data.subtotal,
          delivery_fee: data.deliveryFee,
          tax: data.tax,
          total: data.total,
          delivery_address: data.deliveryAddress,
          notes: data.notes,
          estimated_delivery: estimatedDelivery.toISOString(),
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = data.items.map((item) => ({
        order_id: order.id,
        menu_item_id: item.menuItemId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      return order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast({ title: "Order placed successfully!" });
    },
    onError: (error) => {
      toast({ title: "Failed to place order", description: error.message, variant: "destructive" });
    },
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["all-orders"] });
      toast({ title: "Order status updated" });
    },
    onError: (error) => {
      toast({ title: "Failed to update order", description: error.message, variant: "destructive" });
    },
  });
};
