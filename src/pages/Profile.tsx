import { useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, MapPin, Package, Settings, ChevronRight, Plus, 
  Edit2, Trash2, Star, Phone, Mail, Calendar, CheckCircle2, Heart
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/context/AuthContext";
import { useUserProfile, useUpdateProfile } from "@/hooks/useProfile";
import { useAddresses, useCreateAddress, useUpdateAddress, useDeleteAddress, useSetDefaultAddress, Address } from "@/hooks/useAddresses";
import { useUserOrders } from "@/hooks/useOrders";
import { useFavorites, useRemoveFavorite } from "@/hooks/useFavorites";
import FoodCard from "@/components/food/FoodCard";

type TabType = "profile" | "addresses" | "favorites" | "orders";

const Profile = () => {
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const { data: profile, isLoading: profileLoading } = useUserProfile();
  const { data: addresses = [], isLoading: addressesLoading } = useAddresses();
  const { data: orders = [], isLoading: ordersLoading } = useUserOrders();
  const { data: favorites = [], isLoading: favoritesLoading } = useFavorites();
  const removeFavorite = useRemoveFavorite();

  const updateProfile = useUpdateProfile();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const setDefaultAddress = useSetDefaultAddress();

  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
  });

  const [addressForm, setAddressForm] = useState({
    label: "Home",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    isDefault: false,
  });

  // Initialize profile form when data loads
  useState(() => {
    if (profile) {
      setProfileForm({
        fullName: profile.fullName || "",
        phone: profile.phone || "",
      });
    }
  });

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

  const tabs = [
    { id: "profile" as TabType, label: "Profile", icon: User },
    { id: "addresses" as TabType, label: "Addresses", icon: MapPin },
    { id: "favorites" as TabType, label: "Favorites", icon: Heart },
    { id: "orders" as TabType, label: "Order History", icon: Package },
  ];

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate(profileForm);
  };

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAddress) {
      updateAddress.mutate({ id: editingAddress.id, ...addressForm });
    } else {
      createAddress.mutate(addressForm);
    }
    setIsAddressDialogOpen(false);
    setEditingAddress(null);
    setAddressForm({ label: "Home", street: "", city: "", state: "", zipCode: "", isDefault: false });
  };

  const openEditAddress = (address: Address) => {
    setEditingAddress(address);
    setAddressForm({
      label: address.label,
      street: address.street,
      city: address.city,
      state: address.state || "",
      zipCode: address.zipCode,
      isDefault: address.isDefault,
    });
    setIsAddressDialogOpen(true);
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/10 text-yellow-500",
    confirmed: "bg-blue-500/10 text-blue-500",
    preparing: "bg-purple-500/10 text-purple-500",
    out_for_delivery: "bg-primary/10 text-primary",
    delivered: "bg-green-500/10 text-green-500",
    cancelled: "bg-red-500/10 text-red-500",
  };

  return (
    <>
      <Helmet>
        <title>My Profile - Foodify</title>
        <meta name="description" content="Manage your Foodify profile, addresses, and view order history." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              My <span className="text-gradient">Profile</span>
            </h1>
            <p className="text-muted-foreground">Manage your account settings and preferences</p>
          </motion.div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="bg-card rounded-2xl p-4 shadow-card sticky top-24">
                <div className="flex items-center gap-4 p-4 mb-4 border-b border-border">
                  <div className="w-16 h-16 rounded-full bg-gradient-hero flex items-center justify-center text-primary-foreground text-2xl font-bold">
                    {profile?.fullName?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="font-semibold">{profile?.fullName || "User"}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                  </div>
                </div>

                <nav className="space-y-1">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                          activeTab === tab.id
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        {tab.label}
                        <ChevronRight className={`w-4 h-4 ml-auto transition-transform ${
                          activeTab === tab.id ? "rotate-90" : ""
                        }`} />
                      </button>
                    );
                  })}
                </nav>
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-3"
            >
              <AnimatePresence mode="wait">
                {/* Profile Tab */}
                {activeTab === "profile" && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-card rounded-2xl p-6 shadow-card"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Settings className="w-6 h-6 text-primary" />
                      <h2 className="text-xl font-semibold">Profile Settings</h2>
                    </div>

                    {profileLoading ? (
                      <div className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    ) : (
                      <form onSubmit={handleProfileSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                              <Input
                                id="fullName"
                                value={profileForm.fullName || profile?.fullName || ""}
                                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                                className="pl-10"
                                placeholder="Your full name"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                              <Input
                                id="email"
                                value={user?.email || ""}
                                disabled
                                className="pl-10 bg-secondary"
                              />
                            </div>
                            <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                              <Input
                                id="phone"
                                value={profileForm.phone || profile?.phone || ""}
                                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                                className="pl-10"
                                placeholder="+1 (555) 123-4567"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label>Member Since</Label>
                            <div className="relative">
                              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                              <Input
                                value={user?.created_at ? new Date(user.created_at).toLocaleDateString() : ""}
                                disabled
                                className="pl-10 bg-secondary"
                              />
                            </div>
                          </div>
                        </div>

                        <Button 
                          type="submit" 
                          className="w-full md:w-auto"
                          disabled={updateProfile.isPending}
                        >
                          {updateProfile.isPending ? "Saving..." : "Save Changes"}
                        </Button>
                      </form>
                    )}
                  </motion.div>
                )}

                {/* Addresses Tab */}
                {activeTab === "addresses" && (
                  <motion.div
                    key="addresses"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                  >
                    <div className="bg-card rounded-2xl p-6 shadow-card">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <MapPin className="w-6 h-6 text-primary" />
                          <h2 className="text-xl font-semibold">Saved Addresses</h2>
                        </div>
                        <Dialog open={isAddressDialogOpen} onOpenChange={(open) => {
                          setIsAddressDialogOpen(open);
                          if (!open) {
                            setEditingAddress(null);
                            setAddressForm({ label: "Home", street: "", city: "", state: "", zipCode: "", isDefault: false });
                          }
                        }}>
                          <DialogTrigger asChild>
                            <Button>
                              <Plus className="w-4 h-4 mr-2" />
                              Add Address
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>{editingAddress ? "Edit Address" : "Add New Address"}</DialogTitle>
                              <DialogDescription>
                                {editingAddress ? "Update your delivery address details." : "Add a new delivery address to your account."}
                              </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleAddressSubmit} className="space-y-4">
                              <div className="space-y-2">
                                <Label htmlFor="label">Label</Label>
                                <Input
                                  id="label"
                                  value={addressForm.label}
                                  onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                                  placeholder="Home, Work, etc."
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="street">Street Address</Label>
                                <Input
                                  id="street"
                                  value={addressForm.street}
                                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                                  placeholder="123 Main St"
                                  required
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="city">City</Label>
                                  <Input
                                    id="city"
                                    value={addressForm.city}
                                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                                    placeholder="City"
                                    required
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="state">State</Label>
                                  <Input
                                    id="state"
                                    value={addressForm.state}
                                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                                    placeholder="State"
                                  />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="zipCode">ZIP Code</Label>
                                <Input
                                  id="zipCode"
                                  value={addressForm.zipCode}
                                  onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                                  placeholder="12345"
                                  required
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  id="isDefault"
                                  checked={addressForm.isDefault}
                                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                                  className="rounded border-border"
                                />
                                <Label htmlFor="isDefault" className="text-sm font-normal">
                                  Set as default address
                                </Label>
                              </div>
                              <DialogFooter>
                                <Button type="submit" disabled={createAddress.isPending || updateAddress.isPending}>
                                  {editingAddress ? "Update Address" : "Add Address"}
                                </Button>
                              </DialogFooter>
                            </form>
                          </DialogContent>
                        </Dialog>
                      </div>

                      {addressesLoading ? (
                        <div className="space-y-4">
                          {[1, 2].map((i) => (
                            <Skeleton key={i} className="h-24 w-full" />
                          ))}
                        </div>
                      ) : addresses.length === 0 ? (
                        <div className="text-center py-12">
                          <MapPin className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                          <p className="text-muted-foreground">No addresses saved yet</p>
                          <p className="text-sm text-muted-foreground">Add an address to speed up checkout</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {addresses.map((address) => (
                            <div
                              key={address.id}
                              className={`p-4 rounded-xl border transition-all ${
                                address.isDefault 
                                  ? "border-primary bg-primary/5" 
                                  : "border-border hover:border-primary/50"
                              }`}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex items-start gap-3">
                                  <div className={`p-2 rounded-lg ${address.isDefault ? "bg-primary/10" : "bg-secondary"}`}>
                                    <MapPin className={`w-5 h-5 ${address.isDefault ? "text-primary" : "text-muted-foreground"}`} />
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <p className="font-semibold">{address.label}</p>
                                      {address.isDefault && (
                                        <Badge variant="secondary" className="text-xs">Default</Badge>
                                      )}
                                    </div>
                                    <p className="text-muted-foreground text-sm">
                                      {address.street}
                                    </p>
                                    <p className="text-muted-foreground text-sm">
                                      {address.city}, {address.state} {address.zipCode}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {!address.isDefault && (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => setDefaultAddress.mutate(address.id)}
                                    >
                                      <Star className="w-4 h-4" />
                                    </Button>
                                  )}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openEditAddress(address)}
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </Button>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Delete Address</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete this address? This action cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={() => deleteAddress.mutate(address.id)}
                                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                          Delete
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Favorites Tab */}
                {activeTab === "favorites" && (
                  <motion.div
                    key="favorites"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-card rounded-2xl p-6 shadow-card"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Heart className="w-6 h-6 text-primary" />
                      <h2 className="text-xl font-semibold">My Favorites</h2>
                    </div>

                    {favoritesLoading ? (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="bg-secondary rounded-2xl h-64 animate-pulse" />
                        ))}
                      </div>
                    ) : favorites.length === 0 ? (
                      <div className="text-center py-12">
                        <Heart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground mb-4">No favorites yet</p>
                        <p className="text-sm text-muted-foreground mb-4">
                          Tap the heart icon on any dish to save it here
                        </p>
                        <Link to="/menu">
                          <Button variant="hero">
                            Browse Menu
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {favorites.map((item, index) => (
                          <FoodCard key={item.id} item={item} index={index} />
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === "orders" && (
                  <motion.div
                    key="orders"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-card rounded-2xl p-6 shadow-card"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <Package className="w-6 h-6 text-primary" />
                      <h2 className="text-xl font-semibold">Order History</h2>
                    </div>

                    {ordersLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-20 w-full" />
                        ))}
                      </div>
                    ) : orders.length === 0 ? (
                      <div className="text-center py-12">
                        <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No orders yet</p>
                        <Link to="/menu">
                          <Button variant="hero" className="mt-4">
                            Browse Menu
                          </Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {orders.map((order) => (
                          <Link
                            key={order.id}
                            to={`/orders/${order.id}`}
                            className="block p-4 rounded-xl border border-border hover:border-primary/50 transition-all"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <p className="font-semibold">Order #{order.id.slice(0, 8)}</p>
                                <Badge className={statusColors[order.status] || statusColors.pending}>
                                  {order.status.replace("_", " ")}
                                </Badge>
                              </div>
                              <p className="font-bold text-primary">${order.total.toFixed(2)}</p>
                            </div>
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                              <p>{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
                              <p>{order.createdAt.toLocaleDateString()}</p>
                            </div>
                            {order.status === "delivered" && (
                              <div className="flex items-center gap-1 mt-2 text-green-500 text-sm">
                                <CheckCircle2 className="w-4 h-4" />
                                Delivered successfully
                              </div>
                            )}
                          </Link>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Profile;