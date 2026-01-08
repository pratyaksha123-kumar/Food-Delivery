import { useState } from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  UtensilsCrossed,
  Package,
  Users,
  Plus,
  Edit2,
  Trash2,
  DollarSign,
  TrendingUp,
  ShoppingBag,
  BarChart3,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link, Navigate } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { useAllMenuItems } from "@/hooks/useMenuItems";
import { useAllOrders, useUpdateOrderStatus } from "@/hooks/useOrders";
import {
  useOrderStats,
  useDailyRevenue,
  usePopularItems,
  useOrdersByStatus,
  useCustomerCount,
} from "@/hooks/useAdminAnalytics";

const COLORS = ["#FF6B35", "#22C55E", "#3B82F6", "#A855F7", "#F59E0B", "#EF4444"];

const Admin = () => {
  const { isAdmin, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");

  // Analytics hooks
  const { data: stats, isLoading: statsLoading } = useOrderStats();
  const { data: dailyRevenue = [], isLoading: revenueLoading } = useDailyRevenue(7);
  const { data: popularItems = [], isLoading: itemsLoading } = usePopularItems(5);
  const { data: ordersByStatus = [], isLoading: statusLoading } = useOrdersByStatus();
  const { data: customerCount = 0 } = useCustomerCount();

  // Data hooks
  const { data: menuItems = [] } = useAllMenuItems();
  const { data: orders = [], isLoading: ordersLoading } = useAllOrders();
  const updateOrderStatus = useUpdateOrderStatus();

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">
            You don't have permission to access the admin panel.
          </p>
          <Link to="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      icon: ShoppingBag,
      label: "Total Orders",
      value: stats?.totalOrders || 0,
      subValue: `${stats?.ordersToday || 0} today`,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      trend: stats?.ordersToday > 0 ? "up" : "neutral",
    },
    {
      icon: DollarSign,
      label: "Total Revenue",
      value: `$${(stats?.totalRevenue || 0).toFixed(2)}`,
      subValue: `$${(stats?.revenueToday || 0).toFixed(2)} today`,
      color: "text-green-500",
      bg: "bg-green-500/10",
      trend: stats?.revenueToday > 0 ? "up" : "neutral",
    },
    {
      icon: Users,
      label: "Customers",
      value: customerCount,
      subValue: "Registered users",
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      trend: "up",
    },
    {
      icon: TrendingUp,
      label: "Avg Order Value",
      value: `$${(stats?.averageOrderValue || 0).toFixed(2)}`,
      subValue: `${stats?.pendingOrders || 0} pending`,
      color: "text-primary",
      bg: "bg-primary/10",
      trend: "up",
    },
  ];

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "menu", label: "Menu Items", icon: UtensilsCrossed },
    { id: "orders", label: "Orders", icon: Package },
  ];

  const statusOptions = [
    { value: "pending", label: "Pending" },
    { value: "confirmed", label: "Confirmed" },
    { value: "preparing", label: "Preparing" },
    { value: "out_for_delivery", label: "Out for Delivery" },
    { value: "delivered", label: "Delivered" },
    { value: "cancelled", label: "Cancelled" },
  ];

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500/10 text-yellow-500",
      confirmed: "bg-blue-500/10 text-blue-500",
      preparing: "bg-purple-500/10 text-purple-500",
      out_for_delivery: "bg-primary/10 text-primary",
      delivered: "bg-green-500/10 text-green-500",
      cancelled: "bg-red-500/10 text-red-500",
    };
    return colors[status] || colors.pending;
  };

  return (
    <>
      <Helmet>
        <title>Admin Dashboard - Foodify</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="min-h-screen bg-background">
        <div className="flex">
          {/* Sidebar */}
          <aside className="hidden md:flex w-64 bg-card border-r border-border flex-col h-screen sticky top-0">
            <div className="p-6">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-hero rounded-xl flex items-center justify-center">
                  <UtensilsCrossed className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-gradient">Foodify</span>
              </Link>
            </div>

            <nav className="flex-1 px-4">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-1 font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="p-4 border-t border-border">
              <Link to="/">
                <Button variant="outline" className="w-full">
                  Back to Site
                </Button>
              </Link>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 p-6 md:p-8">
            {/* Mobile Header */}
            <div className="md:hidden flex items-center justify-between mb-6">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-hero rounded-xl flex items-center justify-center">
                  <UtensilsCrossed className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold text-gradient">Admin</span>
              </Link>
            </div>

            {/* Mobile Tabs */}
            <div className="md:hidden flex gap-2 overflow-x-auto pb-4 mb-6">
              {tabs.map((tab) => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? "default" : "secondary"}
                  size="sm"
                  onClick={() => setActiveTab(tab.id)}
                  className="flex-shrink-0"
                >
                  <tab.icon className="w-4 h-4 mr-1" />
                  {tab.label}
                </Button>
              ))}
            </div>

            {/* Dashboard */}
            {activeTab === "dashboard" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div>
                  <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
                  <p className="text-muted-foreground">
                    Welcome to your admin dashboard
                  </p>
                </div>

                {/* Stats */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {statsLoading
                    ? Array(4)
                        .fill(0)
                        .map((_, i) => (
                          <Skeleton key={i} className="h-32 rounded-2xl" />
                        ))
                    : statCards.map((stat, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-card rounded-2xl p-6 shadow-card"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <div
                              className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}
                            >
                              <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                            {stat.trend === "up" && (
                              <ArrowUpRight className="w-5 h-5 text-green-500" />
                            )}
                            {stat.trend === "down" && (
                              <ArrowDownRight className="w-5 h-5 text-red-500" />
                            )}
                          </div>
                          <p className="text-2xl font-bold">{stat.value}</p>
                          <p className="text-muted-foreground text-sm">
                            {stat.label}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {stat.subValue}
                          </p>
                        </motion.div>
                      ))}
                </div>

                {/* Revenue Chart */}
                <div className="bg-card rounded-2xl p-6 shadow-card">
                  <h2 className="font-semibold text-lg mb-4">Revenue (Last 7 Days)</h2>
                  {revenueLoading ? (
                    <Skeleton className="h-64 w-full" />
                  ) : (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={dailyRevenue}>
                          <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                          <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                          <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "hsl(var(--card))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "12px",
                            }}
                            formatter={(value: number) => [`$${value.toFixed(2)}`, "Revenue"]}
                          />
                          <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="#FF6B35"
                            strokeWidth={2}
                            fill="url(#colorRevenue)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Recent Orders */}
                <div className="bg-card rounded-2xl p-6 shadow-card">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-lg">Recent Orders</h2>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab("orders")}>
                      View All
                    </Button>
                  </div>
                  {ordersLoading ? (
                    <div className="space-y-4">
                      {Array(3)
                        .fill(0)
                        .map((_, i) => (
                          <Skeleton key={i} className="h-16 w-full" />
                        ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.slice(0, 5).map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl"
                        >
                          <div>
                            <p className="font-medium">Order #{order.id.slice(0, 8)}</p>
                            <p className="text-sm text-muted-foreground">
                              {order.items.length} items • {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary">${order.total.toFixed(2)}</p>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status.replace("_", " ")}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Analytics */}
            {activeTab === "analytics" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div>
                  <h1 className="text-3xl font-bold mb-2">Analytics</h1>
                  <p className="text-muted-foreground">
                    Detailed insights into your business
                  </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Orders by Status */}
                  <div className="bg-card rounded-2xl p-6 shadow-card">
                    <h2 className="font-semibold text-lg mb-4">Orders by Status</h2>
                    {statusLoading ? (
                      <Skeleton className="h-64 w-full" />
                    ) : (
                      <div className="h-64 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={ordersByStatus}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={2}
                              dataKey="count"
                              nameKey="status"
                            >
                              {ordersByStatus.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "hsl(var(--card))",
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "12px",
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-2 justify-center mt-4">
                      {ordersByStatus.map((item, index) => (
                        <div key={item.status} className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="text-sm text-muted-foreground capitalize">
                            {item.status} ({item.count})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Popular Items */}
                  <div className="bg-card rounded-2xl p-6 shadow-card">
                    <h2 className="font-semibold text-lg mb-4">Top Selling Items</h2>
                    {itemsLoading ? (
                      <Skeleton className="h-64 w-full" />
                    ) : (
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={popularItems} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                            <XAxis type="number" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                            <YAxis
                              type="category"
                              dataKey="name"
                              width={100}
                              tick={{ fontSize: 11 }}
                              stroke="#9CA3AF"
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: "hsl(var(--card))",
                                border: "1px solid hsl(var(--border))",
                                borderRadius: "12px",
                              }}
                              formatter={(value: number, name: string) => [
                                name === "quantity" ? `${value} sold` : `$${value.toFixed(2)}`,
                                name === "quantity" ? "Units" : "Revenue",
                              ]}
                            />
                            <Bar dataKey="quantity" fill="#FF6B35" radius={[0, 4, 4, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>
                </div>

                {/* Daily Orders Chart */}
                <div className="bg-card rounded-2xl p-6 shadow-card">
                  <h2 className="font-semibold text-lg mb-4">Daily Orders (Last 7 Days)</h2>
                  {revenueLoading ? (
                    <Skeleton className="h-64 w-full" />
                  ) : (
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={dailyRevenue}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
                          <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                          <YAxis tick={{ fontSize: 12 }} stroke="#9CA3AF" />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "hsl(var(--card))",
                              border: "1px solid hsl(var(--border))",
                              borderRadius: "12px",
                            }}
                          />
                          <Bar dataKey="orders" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </div>

                {/* Top Items Table */}
                <div className="bg-card rounded-2xl p-6 shadow-card">
                  <h2 className="font-semibold text-lg mb-4">Best Performing Items</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-secondary/50">
                        <tr>
                          <th className="text-left p-4 font-medium">Rank</th>
                          <th className="text-left p-4 font-medium">Item</th>
                          <th className="text-left p-4 font-medium">Units Sold</th>
                          <th className="text-left p-4 font-medium">Revenue</th>
                        </tr>
                      </thead>
                      <tbody>
                        {popularItems.map((item, index) => (
                          <tr key={item.name} className="border-t border-border">
                            <td className="p-4">
                              <span
                                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                  index === 0
                                    ? "bg-yellow-500/10 text-yellow-500"
                                    : index === 1
                                    ? "bg-gray-300/10 text-gray-400"
                                    : index === 2
                                    ? "bg-orange-500/10 text-orange-500"
                                    : "bg-secondary text-muted-foreground"
                                }`}
                              >
                                {index + 1}
                              </span>
                            </td>
                            <td className="p-4 font-medium">{item.name}</td>
                            <td className="p-4">{item.quantity}</td>
                            <td className="p-4 text-primary font-semibold">
                              ${item.revenue.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Menu Items */}
            {activeTab === "menu" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold mb-2">Menu Items</h1>
                    <p className="text-muted-foreground">
                      Manage your food items ({menuItems.length} items)
                    </p>
                  </div>
                  <Button variant="hero">
                    <Plus className="w-4 h-4" />
                    Add Item
                  </Button>
                </div>

                <div className="flex gap-4 mb-4">
                  <Input placeholder="Search items..." className="max-w-xs" />
                </div>

                <div className="bg-card rounded-2xl shadow-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-secondary/50">
                        <tr>
                          <th className="text-left p-4 font-medium">Item</th>
                          <th className="text-left p-4 font-medium">Category</th>
                          <th className="text-left p-4 font-medium">Price</th>
                          <th className="text-left p-4 font-medium">Rating</th>
                          <th className="text-left p-4 font-medium">Status</th>
                          <th className="text-right p-4 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {menuItems.map((item) => (
                          <tr key={item.id} className="border-t border-border">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-12 h-12 rounded-lg object-cover"
                                />
                                <div>
                                  <span className="font-medium">{item.name}</span>
                                  {item.isBestseller && (
                                    <Badge className="ml-2 text-xs">Bestseller</Badge>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-muted-foreground">{item.category}</td>
                            <td className="p-4">${item.price.toFixed(2)}</td>
                            <td className="p-4">⭐ {item.rating}</td>
                            <td className="p-4">
                              <Badge
                                variant={item.isAvailable ? "default" : "secondary"}
                                className={
                                  item.isAvailable
                                    ? "bg-green-500/10 text-green-500"
                                    : "bg-red-500/10 text-red-500"
                                }
                              >
                                {item.isAvailable ? "Available" : "Unavailable"}
                              </Badge>
                            </td>
                            <td className="p-4">
                              <div className="flex justify-end gap-2">
                                <Button variant="ghost" size="icon">
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive">
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Orders */}
            {activeTab === "orders" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div>
                  <h1 className="text-3xl font-bold mb-2">Orders</h1>
                  <p className="text-muted-foreground">
                    Manage customer orders ({orders.length} total)
                  </p>
                </div>

                <div className="bg-card rounded-2xl shadow-card overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-secondary/50">
                        <tr>
                          <th className="text-left p-4 font-medium">Order ID</th>
                          <th className="text-left p-4 font-medium">Date</th>
                          <th className="text-left p-4 font-medium">Items</th>
                          <th className="text-left p-4 font-medium">Total</th>
                          <th className="text-left p-4 font-medium">Status</th>
                          <th className="text-left p-4 font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id} className="border-t border-border">
                            <td className="p-4">
                              <span className="font-mono text-sm">#{order.id.slice(0, 8)}</span>
                            </td>
                            <td className="p-4 text-muted-foreground">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-4">{order.items.length} items</td>
                            <td className="p-4 font-semibold text-primary">
                              ${order.total.toFixed(2)}
                            </td>
                            <td className="p-4">
                              <Badge className={getStatusColor(order.status)}>
                                {order.status.replace("_", " ")}
                              </Badge>
                            </td>
                            <td className="p-4">
                              <Select
                                value={order.status}
                                onValueChange={(value) =>
                                  updateOrderStatus.mutate({
                                    id: order.id,
                                    status: value as any,
                                  })
                                }
                              >
                                <SelectTrigger className="w-40">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {statusOptions.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                      {option.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
          </main>
        </div>
      </div>
    </>
  );
};

export default Admin;