import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Category } from "@/types/food";
import { 
  Pizza, 
  Beef, 
  UtensilsCrossed, 
  Soup, 
  IceCream, 
  Coffee,
  Salad,
  Fish,
  Sandwich,
  Cookie,
  CakeSlice,
  Drumstick,
  Croissant,
  Wine,
  Milk,
  Egg,
  Apple,
  Cherry,
  Citrus,
  Grape,
  LeafyGreen,
  Wheat,
  Popcorn,
  Flame,
  Ham,
  Carrot,
  LucideIcon
} from "lucide-react";

interface CategoryCardProps {
  category: Category;
  index?: number;
}

const iconMap: Record<string, LucideIcon> = {
  Pizza,
  Beef,
  UtensilsCrossed,
  Soup,
  IceCream,
  Coffee,
  Salad,
  Fish,
  Sandwich,
  Cookie,
  CakeSlice,
  Drumstick,
  Croissant,
  Wine,
  Milk,
  Egg,
  Apple,
  Cherry,
  Citrus,
  Grape,
  LeafyGreen,
  Wheat,
  Popcorn,
  Flame,
  Ham,
  Carrot,
};

const CategoryCard = ({ category, index = 0 }: CategoryCardProps) => {
  const IconComponent = iconMap[category.icon] || UtensilsCrossed;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link
        to={`/menu?category=${category.name}`}
        className="group flex flex-col items-center gap-3 p-4 md:p-6 rounded-2xl bg-card shadow-soft hover:shadow-hover hover:-translate-y-1 transition-all duration-300"
      >
        <div className="w-16 h-16 md:w-20 md:h-20 flex items-center justify-center group-hover:scale-110 group-hover:animate-bounce-soft transition-transform duration-300">
          <IconComponent className="w-10 h-10 md:w-12 md:h-12 text-primary" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
            {category.name}
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            {category.itemCount} items
          </p>
        </div>
      </Link>
    </motion.div>
  );
};

export default CategoryCard;
