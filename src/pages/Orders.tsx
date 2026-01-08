import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Package, Clock, CheckCircle2, Truck, ChefHat, AlertCircle, Bell, Wifi } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useUserOrders } from "@/hooks/useOrders";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const statusConfig = {
  pending: {
    icon: Clock,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10",
    label: "Order Placed",
  },
  confirmed: {
    icon: CheckCircle2,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    label: "Confirmed",
  },
  preparing: {
    icon: ChefHat,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    label: "Preparing",
  },
  out_for_delivery: {
    icon: Truck,
    color: "text-primary",
    bg: "bg-primary/10",
    label: "On the Way",
  },
  delivered: {
    icon: CheckCircle2,
    color: "text-green-500",
    bg: "bg-green-500/10",
    label: "Delivered",
  },
  cancelled: {
    icon: AlertCircle,
    color: "text-red-500",
    bg: "bg-red-500/10",
    label: "Cancelled",
  },
};

const Orders = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: orders = [], isLoading, dataUpdatedAt } = useUserOrders();
  const [lastUpdate, setLastUpdate] = useState<number>(0);
  const [showUpdateBadge, setShowUpdateBadge] = useState(false);

  // Show update animation when data changes
  useEffect(() => {
    if (dataUpdatedAt > lastUpdate && lastUpdate > 0) {
      setShowUpdateBadge(true);
      setTimeout(() => setShowUpdateBadge(false), 3000);
    }
    setLastUpdate(dataUpdatedAt);
  }, [dataUpdatedAt, lastUpdate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-20 text-center">
          <div className="animate-pulse">Loading...</div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Helmet>
          <title>Orders - Foodify</title>
        </Helmet>
        <div className="min-h-screen bg-background">
          <Navbar />
          <main className="container mx-auto px-4 py-20 text-center">
            <div className="w-24 h-24 mx-auto mb-6 bg-secondary rounded-full flex items-center justify-center">
              <Package className="w-12 h-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Please sign in</h2>
            <p className="text-muted-foreground mb-6">
              Sign in to view your order history
            </p>
            <Link to="/auth">
              <Button variant="hero" size="lg">
                Sign In
              </Button>
            </Link>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Your Orders - Foodify</title>
        <meta name="description" content="Track your Foodify orders in real-time." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                  Your <span className="text-gradient">Orders</span>
                </h1>
                <p className="text-muted-foreground">Track and manage your orders in real-time</p>
              </div>
              
              {/* Real-time indicator */}
              <div className="flex items-center gap-2">
                <AnimatePresence>
                  {showUpdateBadge && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                    >
                      <Badge variant="secondary" className="bg-green-500/10 text-green-500 border-green-500/20">
                        <Bell className="w-3 h-3 mr-1" />
                        Updated
                      </Badge>
                    </motion.div>
                  )}
                </AnimatePresence>
                <Badge variant="outline" className="gap-1">
                  <Wifi className="w-3 h-3 text-green-500" />
                  Live
                </Badge>
              </div>
            </div>
          </motion.div>

          {isLoading ? (
            <div className="space-y-6">
              {[1, 2].map((i) => (
                <div key={i} className="bg-card rounded-2xl p-6 shadow-card">
                  <Skeleton className="h-8 w-32 mb-4" />
                  <Skeleton className="h-4 w-48 mb-6" />
                  <div className="space-y-3">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="w-24 h-24 mx-auto mb-6 bg-secondary rounded-full flex items-center justify-center">
                <Package className="w-12 h-12 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-semibold mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-6">
                Your order history will appear here
              </p>
              <Link to="/menu">
                <Button variant="hero" size="lg">
                  Browse Menu
                </Button>
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-6">
              {orders.map((order, index) => {
                const status = statusConfig[order.status] || statusConfig.pending;
                const StatusIcon = status.icon;
                const isActive = order.status !== "delivered" && order.status !== "cancelled";

                return (
                  <Link to={`/orders/${order.id}`} key={order.id}>
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`bg-card rounded-2xl p-6 shadow-card relative overflow-hidden cursor-pointer hover:shadow-lg transition-shadow ${
                        isActive ? 'ring-2 ring-primary/20' : ''
                      }`}
                    >
                      {/* Live pulse for active orders */}
                      {isActive && (
                        <div className="absolute top-4 right-4">
                          <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                          </span>
                        </div>
                      )}

                      {/* Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div>
                          <p className="font-semibold text-lg">Order #{order.id.slice(0, 8)}</p>
                          <p className="text-sm text-muted-foreground">
                            {order.createdAt.toLocaleDateString("en-US", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                        <motion.div
                          key={order.status}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${status.bg}`}
                        >
                          <StatusIcon className={`w-5 h-5 ${status.color}`} />
                          <span className={`font-medium ${status.color}`}>
                            {status.label}
                          </span>
                        </motion.div>
                      </div>

                      {/* Order Progress */}
                      {order.status !== "delivered" && order.status !== "cancelled" && (
                        <div className="mb-6">
                          <div className="flex items-center justify-between mb-2">
                            {["pending", "confirmed", "preparing", "out_for_delivery", "delivered"].map((key, i) => {
                              const config = statusConfig[key as keyof typeof statusConfig];
                              const StepIcon = config.icon;
                              const statusOrder = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered"];
                              const currentIndex = statusOrder.indexOf(order.status);
                              const isStepActive = currentIndex >= i;
                              const isCurrent = currentIndex === i;
                              
                              return (
                                <motion.div
                                  key={key}
                                  initial={false}
                                  animate={{ 
                                    scale: isCurrent ? 1.1 : 1,
                                  }}
                                  className={`flex flex-col items-center ${
                                    isStepActive ? "text-primary" : "text-muted-foreground"
                                  }`}
                                >
                                  <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                                      isStepActive ? "bg-primary/10" : "bg-secondary"
                                    } ${isCurrent ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}
                                  >
                                    <StepIcon className="w-5 h-5" />
                                  </div>
                                  <span className="text-xs mt-2 hidden sm:block">
                                    {config.label}
                                  </span>
                                </motion.div>
                              );
                            })}
                          </div>
                          <div className="relative h-1 bg-secondary rounded-full mt-4 overflow-hidden">
                            <motion.div
                              initial={false}
                              animate={{
                                width: `${
                                  ((["pending", "confirmed", "preparing", "out_for_delivery", "delivered"].indexOf(order.status) + 1) /
                                    5) *
                                  100
                                }%`,
                              }}
                              transition={{ duration: 0.5, ease: "easeOut" }}
                              className="absolute h-full bg-primary rounded-full"
                            />
                          </div>
                        </div>
                      )}

                      {/* Items Preview */}
                      <div className="space-y-3 mb-4">
                        {order.items.slice(0, 2).map((item) => (
                          <div key={item.id} className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                              <img
                                src={item.image || "/placeholder.svg"}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{item.name}</p>
                              <p className="text-sm text-muted-foreground">
                                Qty: {item.quantity}
                              </p>
                            </div>
                            <span className="font-medium">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <p className="text-sm text-muted-foreground">
                            +{order.items.length - 2} more items
                          </p>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
                        <div>
                          <p className="text-sm text-muted-foreground">
                            Delivery to: {order.deliveryAddress.street}, {order.deliveryAddress.city}
                          </p>
                          {order.estimatedDelivery && isActive && (
                            <p className="text-sm font-medium text-primary">
                              Tap to track live
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Total</p>
                          <p className="text-xl font-bold text-primary">
                            ${order.total.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Orders;
