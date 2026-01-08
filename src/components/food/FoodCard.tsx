import { forwardRef } from "react";
import { motion } from "framer-motion";
import { Star, Clock, Flame, Leaf, Plus, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FoodItem } from "@/types/food";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToggleFavorite, useFavoriteIds } from "@/hooks/useFavorites";
import { toast } from "sonner";

interface FoodCardProps {
  item: FoodItem;
  index?: number;
}

const FoodCard = forwardRef<HTMLDivElement, FoodCardProps>(
  ({ item, index = 0 }, ref) => {
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();
    const { toggle, isLoading } = useToggleFavorite();
    const { data: favoriteIds = new Set() } = useFavoriteIds();
    const isFavorite = favoriteIds.has(item.id);

    const handleAddToCart = (e: React.MouseEvent) => {
      e.stopPropagation();
      addToCart(item);
      toast.success(`${item.name} added to cart!`);
    };

    const handleToggleFavorite = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isAuthenticated) {
        toast.error("Please sign in to save favorites");
        return;
      }
      toggle(item.id);
    };

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: index * 0.1 }}
        className="group relative bg-card rounded-2xl overflow-hidden shadow-card hover:shadow-hover transition-all duration-500"
      >
        {/* Image Container */}
        <div className="relative h-48 overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {item.isBestseller && (
              <span className="px-3 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full">
                Bestseller
              </span>
            )}
            {item.isVegetarian && (
              <span className="p-1.5 bg-green-500 text-primary-foreground rounded-full">
                <Leaf className="w-3 h-3" />
              </span>
            )}
            {item.isSpicy && (
              <span className="p-1.5 bg-accent text-accent-foreground rounded-full">
                <Flame className="w-3 h-3" />
              </span>
            )}
          </div>

          {/* Favorite Button */}
          <button
            onClick={handleToggleFavorite}
            disabled={isLoading}
            className="absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors duration-200 disabled:opacity-50"
          >
            <Heart
              className={`w-5 h-5 transition-colors duration-200 ${
                isFavorite
                  ? "fill-red-500 text-red-500"
                  : "text-muted-foreground hover:text-red-500"
              }`}
            />
          </button>

          {/* Quick Add Button */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
            className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          >
            <Button
              variant="cart"
              size="icon"
              onClick={handleAddToCart}
              className="shadow-lg"
            >
              <Plus className="w-5 h-5" />
            </Button>
          </motion.div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors duration-300">
              {item.name}
            </h3>
            <span className="text-lg font-bold text-primary whitespace-nowrap">
              ${item.price.toFixed(2)}
            </span>
          </div>

          <p className="text-muted-foreground text-sm line-clamp-2">
            {item.description}
          </p>

          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-primary text-primary" />
                <span className="text-sm font-medium">{item.rating}</span>
                <span className="text-xs text-muted-foreground">
                  ({item.reviews || 0})
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="text-xs">{item.preparationTime}</span>
            </div>
          </div>

          {/* Add to Cart Button */}
          <Button
            className="w-full"
            onClick={handleAddToCart}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add to Cart
          </Button>
        </div>
      </motion.div>
    );
  }
);

FoodCard.displayName = "FoodCard";

export default FoodCard;