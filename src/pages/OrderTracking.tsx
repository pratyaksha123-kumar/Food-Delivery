import { useState, useEffect } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Package, Clock, CheckCircle2, Truck, ChefHat, AlertCircle, 
  ArrowLeft, MapPin, Phone, MessageSquare, Wifi, RefreshCw
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';

interface Order {
  id: string;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number | null;
  tax: number;
  total: number;
  delivery_address: { street: string; city: string; state?: string; zipCode: string } | null;
  payment_method: string | null;
  notes: string | null;
  estimated_delivery: string | null;
  created_at: string;
  items: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }[];
}

const statusSteps = [
  { key: 'pending', icon: Clock, label: 'Order Placed', description: 'Your order has been received' },
  { key: 'confirmed', icon: CheckCircle2, label: 'Confirmed', description: 'Restaurant confirmed your order' },
  { key: 'preparing', icon: ChefHat, label: 'Preparing', description: 'Your food is being prepared' },
  { key: 'out_for_delivery', icon: Truck, label: 'On the Way', description: 'Driver is heading to you' },
  { key: 'delivered', icon: Package, label: 'Delivered', description: 'Enjoy your meal!' },
];

const OrderTracking = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState<string>("");
  const [lastStatusChange, setLastStatusChange] = useState<string>("");

  // Fetch order data
  useEffect(() => {
    const fetchOrder = async () => {
      if (!user || !orderId) return;

      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .eq("user_id", user.id)
        .single();

      if (orderError) {
        console.error("Error fetching order:", orderError);
        setIsLoading(false);
        return;
      }

      const { data: items, error: itemsError } = await supabase
        .from("order_items")
        .select("*, menu_items(image)")
        .eq("order_id", orderId);

      if (itemsError) {
        console.error("Error fetching items:", itemsError);
      }

      setOrder({
        ...orderData,
        delivery_address: orderData.delivery_address as Order['delivery_address'],
        items: (items || []).map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          quantity: item.quantity,
          image: item.menu_items?.image || undefined,
        })),
      });
      setIsLoading(false);
    };

    fetchOrder();
  }, [user, orderId]);

  // Real-time subscription
  useEffect(() => {
    if (!user || !orderId) return;

    const channel = supabase
      .channel(`order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          console.log('Real-time update:', payload);
          
          const newStatus = payload.new.status as OrderStatus;
          const statusLabels: Record<string, string> = {
            confirmed: '🎉 Your order has been confirmed!',
            preparing: '👨‍🍳 Your order is being prepared!',
            out_for_delivery: '🚗 Your order is on the way!',
            delivered: '✅ Your order has been delivered!',
            cancelled: '❌ Your order has been cancelled.',
          };

          if (statusLabels[newStatus]) {
            toast.success(statusLabels[newStatus]);
          }

          setOrder((prev) => prev ? { ...prev, ...payload.new } : prev);
          setLastStatusChange(new Date().toLocaleTimeString());
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, orderId]);

  // Countdown timer
  useEffect(() => {
    if (!order?.estimated_delivery || order.status === 'delivered' || order.status === 'cancelled') {
      setTimeRemaining("");
      return;
    }

    const updateTimer = () => {
      const now = new Date().getTime();
      const target = new Date(order.estimated_delivery!).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeRemaining("Arriving now!");
        return;
      }

      const minutes = Math.floor(diff / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeRemaining(`${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [order?.estimated_delivery, order?.status]);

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
    return <Navigate to="/auth" replace />;
  }

  const currentStepIndex = statusSteps.findIndex((s) => s.key === order?.status);
  const isCancelled = order?.status === 'cancelled';

  return (
    <>
      <Helmet>
        <title>Track Order #{orderId?.slice(0, 8)} - Foodify</title>
        <meta name="description" content="Track your Foodify order in real-time with live status updates." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 py-8">
          {/* Back Button */}
          <Link to="/orders" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Orders
          </Link>

          {isLoading ? (
            <div className="space-y-6">
              <Skeleton className="h-12 w-64" />
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          ) : !order ? (
            <div className="text-center py-20">
              <AlertCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h2 className="text-2xl font-semibold mb-2">Order not found</h2>
              <p className="text-muted-foreground mb-6">This order doesn't exist or you don't have access to it.</p>
              <Link to="/orders">
                <Button variant="hero">View All Orders</Button>
              </Link>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold mb-1">
                    Order <span className="text-gradient">#{order.id.slice(0, 8)}</span>
                  </h1>
                  <p className="text-muted-foreground">
                    Placed on {new Date(order.created_at).toLocaleDateString("en-US", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="gap-1 animate-pulse">
                    <Wifi className="w-3 h-3 text-green-500" />
                    Live Tracking
                  </Badge>
                  {lastStatusChange && (
                    <Badge variant="secondary" className="gap-1">
                      <RefreshCw className="w-3 h-3" />
                      Updated {lastStatusChange}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Countdown Timer */}
              {timeRemaining && !isCancelled && (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-gradient-hero text-primary-foreground rounded-2xl p-6 text-center"
                >
                  <p className="text-sm opacity-90 mb-1">Estimated Arrival</p>
                  <p className="text-4xl font-bold">{timeRemaining}</p>
                </motion.div>
              )}

              {/* Status Timeline */}
              <div className="bg-card rounded-2xl p-6 shadow-card">
                <h2 className="text-xl font-semibold mb-6">Order Status</h2>
                
                {isCancelled ? (
                  <div className="flex items-center gap-4 p-4 bg-red-500/10 rounded-xl">
                    <AlertCircle className="w-10 h-10 text-red-500" />
                    <div>
                      <p className="font-semibold text-red-500">Order Cancelled</p>
                      <p className="text-sm text-muted-foreground">This order has been cancelled</p>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    {/* Progress Line */}
                    <div className="absolute left-[23px] top-8 bottom-8 w-0.5 bg-border" />
                    <motion.div
                      initial={false}
                      animate={{
                        height: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%`,
                      }}
                      transition={{ duration: 0.5 }}
                      className="absolute left-[23px] top-8 w-0.5 bg-primary origin-top"
                    />

                    {/* Steps */}
                    <div className="space-y-6">
                      {statusSteps.map((step, index) => {
                        const StepIcon = step.icon;
                        const isCompleted = index <= currentStepIndex;
                        const isCurrent = index === currentStepIndex;

                        return (
                          <motion.div
                            key={step.key}
                            initial={false}
                            animate={{
                              opacity: isCompleted ? 1 : 0.5,
                              x: isCurrent ? 4 : 0,
                            }}
                            className="flex items-start gap-4"
                          >
                            <div
                              className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                                isCompleted 
                                  ? "bg-primary text-primary-foreground" 
                                  : "bg-secondary text-muted-foreground"
                              } ${isCurrent ? "ring-4 ring-primary/30" : ""}`}
                            >
                              <StepIcon className="w-5 h-5" />
                              {isCurrent && (
                                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-4 w-4 bg-primary"></span>
                                </span>
                              )}
                            </div>
                            <div className="flex-1 pt-2">
                              <p className={`font-semibold ${isCompleted ? "text-foreground" : "text-muted-foreground"}`}>
                                {step.label}
                              </p>
                              <p className="text-sm text-muted-foreground">{step.description}</p>
                            </div>
                            {isCompleted && index < currentStepIndex && (
                              <CheckCircle2 className="w-5 h-5 text-green-500 mt-3" />
                            )}
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Order Details */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Items */}
                <div className="bg-card rounded-2xl p-6 shadow-card">
                  <h2 className="text-xl font-semibold mb-4">Order Items</h2>
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-secondary flex-shrink-0">
                          <img
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-border mt-4 pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${order.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Delivery Fee</span>
                      <span>${(order.delivery_fee || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span>${order.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg pt-2 border-t border-border">
                      <span>Total</span>
                      <span className="text-primary">${order.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Delivery Info */}
                <div className="bg-card rounded-2xl p-6 shadow-card">
                  <h2 className="text-xl font-semibold mb-4">Delivery Details</h2>
                  
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium">Delivery Address</p>
                        <p className="text-muted-foreground">
                          {order.delivery_address?.street}<br />
                          {order.delivery_address?.city}, {order.delivery_address?.state} {order.delivery_address?.zipCode}
                        </p>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="flex items-start gap-3">
                        <MessageSquare className="w-5 h-5 text-primary mt-0.5" />
                        <div>
                          <p className="font-medium">Order Notes</p>
                          <p className="text-muted-foreground">{order.notes}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium">Need Help?</p>
                        <p className="text-muted-foreground">Contact support: (555) 123-4567</p>
                      </div>
                    </div>
                  </div>

                  {order.status === 'out_for_delivery' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 p-4 bg-primary/10 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                          <Truck className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">Your driver is on the way!</p>
                          <p className="text-sm text-muted-foreground">They'll be there soon</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
};

export default OrderTracking;