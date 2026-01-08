import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "@/hooks/use-toast";
import { FoodItem } from "@/types/food";

interface FavoriteRow {
  id: string;
  user_id: string;
  menu_item_id: string;
  created_at: string;
  menu_items: {
    id: string;
    name: string;
    description: string | null;
    price: number;
    image: string | null;
    rating: number | null;
    prep_time: string | null;
    is_vegetarian: boolean | null;
    is_spicy: boolean | null;
    is_bestseller: boolean | null;
    is_available: boolean | null;
    category_id: string | null;
    categories: {
      name: string;
    } | null;
  };
}

export const useFavorites = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from("favorites")
        .select(`
          id,
          user_id,
          menu_item_id,
          created_at,
          menu_items (
            id,
            name,
            description,
            price,
            image,
            rating,
            prep_time,
            is_vegetarian,
            is_spicy,
            is_bestseller,
            is_available,
            category_id,
            categories (
              name
            )
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return (data as unknown as FavoriteRow[]).map((fav) => ({
        id: fav.menu_items.id,
        name: fav.menu_items.name,
        description: fav.menu_items.description || "",
        price: fav.menu_items.price,
        image: fav.menu_items.image || "",
        rating: fav.menu_items.rating || 0,
        preparationTime: fav.menu_items.prep_time || "15-20 min",
        isVegetarian: fav.menu_items.is_vegetarian || false,
        isSpicy: fav.menu_items.is_spicy || false,
        isBestseller: fav.menu_items.is_bestseller || false,
        isAvailable: fav.menu_items.is_available !== false,
        category: fav.menu_items.categories?.name || "",
        categoryId: fav.menu_items.category_id || undefined,
      })) as FoodItem[];
    },
    enabled: !!user?.id,
  });
};

export const useFavoriteIds = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["favorite-ids", user?.id],
    queryFn: async () => {
      if (!user?.id) return new Set<string>();

      const { data, error } = await supabase
        .from("favorites")
        .select("menu_item_id")
        .eq("user_id", user.id);

      if (error) throw error;

      return new Set(data.map((fav) => fav.menu_item_id));
    },
    enabled: !!user?.id,
  });
};

export const useAddFavorite = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (menuItemId: string) => {
      if (!user?.id) throw new Error("Must be logged in");

      const { error } = await supabase.from("favorites").insert({
        user_id: user.id,
        menu_item_id: menuItemId,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      queryClient.invalidateQueries({ queryKey: ["favorite-ids"] });
      toast({
        title: "Added to favorites",
        description: "This dish has been saved to your favorites.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add to favorites. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useRemoveFavorite = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (menuItemId: string) => {
      if (!user?.id) throw new Error("Must be logged in");

      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("menu_item_id", menuItemId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      queryClient.invalidateQueries({ queryKey: ["favorite-ids"] });
      toast({
        title: "Removed from favorites",
        description: "This dish has been removed from your favorites.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove from favorites. Please try again.",
        variant: "destructive",
      });
    },
  });
};

export const useToggleFavorite = () => {
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();
  const { data: favoriteIds = new Set() } = useFavoriteIds();

  const toggle = (menuItemId: string) => {
    if (favoriteIds.has(menuItemId)) {
      removeFavorite.mutate(menuItemId);
    } else {
      addFavorite.mutate(menuItemId);
    }
  };

  return {
    toggle,
    isFavorite: (menuItemId: string) => favoriteIds.has(menuItemId),
    isLoading: addFavorite.isPending || removeFavorite.isPending,
  };
};
