import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface OrderStats {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  ordersToday: number;
  revenueToday: number;
  pendingOrders: number;
  deliveredOrders: number;
}

interface DailyRevenue {
  date: string;
  revenue: number;
  orders: number;
}

interface PopularItem {
  name: string;
  quantity: number;
  revenue: number;
}

interface OrderByStatus {
  status: string;
  count: number;
}

export const useOrderStats = () => {
  return useQuery({
    queryKey: ["admin-order-stats"],
    queryFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: orders, error } = await supabase
        .from("orders")
        .select("*");

      if (error) throw error;

      const totalOrders = orders.length;
      const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0);
      const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      
      const todayOrders = orders.filter(
        (o) => new Date(o.created_at) >= today
      );
      const ordersToday = todayOrders.length;
      const revenueToday = todayOrders.reduce((sum, o) => sum + Number(o.total), 0);
      
      const pendingOrders = orders.filter(
        (o) => !["delivered", "cancelled"].includes(o.status)
      ).length;
      const deliveredOrders = orders.filter((o) => o.status === "delivered").length;

      return {
        totalOrders,
        totalRevenue,
        averageOrderValue,
        ordersToday,
        revenueToday,
        pendingOrders,
        deliveredOrders,
      } as OrderStats;
    },
  });
};

export const useDailyRevenue = (days: number = 7) => {
  return useQuery({
    queryKey: ["admin-daily-revenue", days],
    queryFn: async () => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const { data: orders, error } = await supabase
        .from("orders")
        .select("created_at, total")
        .gte("created_at", startDate.toISOString())
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Group by date
      const revenueByDate: Record<string, { revenue: number; orders: number }> = {};
      
      // Initialize all days
      for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (days - 1 - i));
        const dateStr = date.toISOString().split("T")[0];
        revenueByDate[dateStr] = { revenue: 0, orders: 0 };
      }

      // Fill in actual data
      orders.forEach((order) => {
        const dateStr = new Date(order.created_at).toISOString().split("T")[0];
        if (revenueByDate[dateStr]) {
          revenueByDate[dateStr].revenue += Number(order.total);
          revenueByDate[dateStr].orders += 1;
        }
      });

      return Object.entries(revenueByDate).map(([date, data]) => ({
        date: new Date(date).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
        revenue: Math.round(data.revenue * 100) / 100,
        orders: data.orders,
      })) as DailyRevenue[];
    },
  });
};

export const usePopularItems = (limit: number = 5) => {
  return useQuery({
    queryKey: ["admin-popular-items", limit],
    queryFn: async () => {
      const { data: orderItems, error } = await supabase
        .from("order_items")
        .select("name, quantity, price");

      if (error) throw error;

      // Aggregate by item name
      const itemStats: Record<string, { quantity: number; revenue: number }> = {};
      
      orderItems.forEach((item) => {
        if (!itemStats[item.name]) {
          itemStats[item.name] = { quantity: 0, revenue: 0 };
        }
        itemStats[item.name].quantity += item.quantity;
        itemStats[item.name].revenue += Number(item.price) * item.quantity;
      });

      return Object.entries(itemStats)
        .map(([name, stats]) => ({
          name,
          quantity: stats.quantity,
          revenue: Math.round(stats.revenue * 100) / 100,
        }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, limit) as PopularItem[];
    },
  });
};

export const useOrdersByStatus = () => {
  return useQuery({
    queryKey: ["admin-orders-by-status"],
    queryFn: async () => {
      const { data: orders, error } = await supabase
        .from("orders")
        .select("status");

      if (error) throw error;

      const statusCounts: Record<string, number> = {};
      orders.forEach((order) => {
        statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
      });

      return Object.entries(statusCounts).map(([status, count]) => ({
        status: status.replace("_", " "),
        count,
      })) as OrderByStatus[];
    },
  });
};

export const useRecentOrders = (limit: number = 10) => {
  return useQuery({
    queryKey: ["admin-recent-orders", limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, order_items(name, quantity, price)")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data;
    },
  });
};

export const useCustomerCount = () => {
  return useQuery({
    queryKey: ["admin-customer-count"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id", { count: "exact" });

      if (error) throw error;
      return data?.length || 0;
    },
  });
};