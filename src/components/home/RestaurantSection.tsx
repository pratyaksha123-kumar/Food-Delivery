import { motion } from "framer-motion";
import FoodCard from "@/components/food/FoodCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useItemsByLocation } from "@/hooks/useMenuItems";

interface RestaurantSectionProps {
  location: string;
}

const RestaurantSection = ({ location }: RestaurantSectionProps) => {
  const { data: items = [], isLoading } = useItemsByLocation(location);

  return (
    <section className="py-10">
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        key={location}
        className="text-2xl md:text-3xl font-bold text-foreground mb-6"
      >
        Restaurants in {location}
      </motion.h2>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-card rounded-2xl overflow-hidden shadow-card">
              <Skeleton className="w-full h-48" />
              <div className="p-4 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, index) => (
            <FoodCard key={item.id} item={item} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-card rounded-2xl">
          <p className="text-muted-foreground">No restaurants available in {location} yet</p>
        </div>
      )}
    </section>
  );
};

export default RestaurantSection;
