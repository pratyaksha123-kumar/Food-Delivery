import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { FoodItem } from "@/types/food";
import { toast } from "@/hooks/use-toast";

interface MenuItemRow {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  category_id: string | null;
  rating: number | null;
  prep_time: string | null;
  is_vegetarian: boolean | null;
  is_spicy: boolean | null;
  is_bestseller: boolean | null;
  is_available: boolean | null;
  location: string | null;
  categories: { name: string } | null;
}

const mapToFoodItem = (item: MenuItemRow): FoodItem => ({
  id: item.id,
  name: item.name,
  description: item.description || "",
  price: Number(item.price),
  image: item.image || "/placeholder.svg",
  category: item.categories?.name || "Other",
  categoryId: item.category_id || undefined,
  rating: Number(item.rating) || 0,
  reviews: Math.floor(Math.random() * 200) + 50,
  preparationTime: item.prep_time || "15-20 min",
  isVegetarian: item.is_vegetarian || false,
  isSpicy: item.is_spicy || false,
  isBestseller: item.is_bestseller || false,
  isAvailable: item.is_available ?? true,
  location: item.location || "Delhi NCR",
});

export const useMenuItems = (categoryId?: string) => {
  return useQuery({
    queryKey: ["menu-items", categoryId],
    queryFn: async () => {
      let query = supabase
        .from("menu_items")
        .select("*, categories(name)")
        .eq("is_available", true)
        .order("created_at", { ascending: false });

      if (categoryId) {
        query = query.eq("category_id", categoryId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return (data as MenuItemRow[]).map(mapToFoodItem);
    },
  });
};

export const useAllMenuItems = () => {
  return useQuery({
    queryKey: ["all-menu-items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*, categories(name)")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data as MenuItemRow[]).map(mapToFoodItem);
    },
  });
};

export const usePopularItems = () => {
  return useQuery({
    queryKey: ["popular-items"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*, categories(name)")
        .eq("is_bestseller", true)
        .eq("is_available", true)
        .limit(6);

      if (error) throw error;
      return (data as MenuItemRow[]).map(mapToFoodItem);
    },
  });
};

export const useItemsByLocation = (location: string) => {
  return useQuery({
    queryKey: ["items-by-location", location],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("menu_items")
        .select("*, categories(name)")
        .eq("location", location)
        .eq("is_available", true)
        .order("is_bestseller", { ascending: false })
        .limit(12);

      if (error) throw error;
      return (data as MenuItemRow[]).map(mapToFoodItem);
    },
  });
};

interface CreateMenuItemData {
  name: string;
  description?: string;
  price: number;
  image?: string;
  category_id?: string;
  is_vegetarian?: boolean;
  is_spicy?: boolean;
  is_bestseller?: boolean;
}

export const useCreateMenuItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateMenuItemData) => {
      const { error } = await supabase.from("menu_items").insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["all-menu-items"] });
      toast({ title: "Menu item created successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to create menu item", description: error.message, variant: "destructive" });
    },
  });
};

export const useUpdateMenuItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: CreateMenuItemData & { id: string }) => {
      const { error } = await supabase.from("menu_items").update(data).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["all-menu-items"] });
      toast({ title: "Menu item updated successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to update menu item", description: error.message, variant: "destructive" });
    },
  });
};

export const useDeleteMenuItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("menu_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["all-menu-items"] });
      toast({ title: "Menu item deleted successfully" });
    },
    onError: (error) => {
      toast({ title: "Failed to delete menu item", description: error.message, variant: "destructive" });
    },
  });
};
