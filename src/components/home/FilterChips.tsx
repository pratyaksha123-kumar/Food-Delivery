import { motion } from "framer-motion";
import { SlidersHorizontal, Tag, Star, PawPrint, Armchair, Wine, Clock } from "lucide-react";
import { useState } from "react";

const filters = [
  { id: "filters", label: "Filters", icon: SlidersHorizontal },
  { id: "offers", label: "Offers", icon: Tag },
  { id: "rating", label: "Rating: 4.5+", icon: Star },
  { id: "pet", label: "Pet Friendly", icon: PawPrint },
  { id: "outdoor", label: "Outdoor Seating", icon: Armchair },
  { id: "alcohol", label: "Serves Alcohol", icon: Wine },
  { id: "open", label: "Open Now", icon: Clock },
];

const FilterChips = () => {
  const [activeFilters, setActiveFilters] = useState<string[]>([]);

  const toggleFilter = (filterId: string) => {
    setActiveFilters((prev) =>
      prev.includes(filterId)
        ? prev.filter((id) => id !== filterId)
        : [...prev, filterId]
    );
  };

  return (
    <div className="flex flex-wrap gap-3">
      {filters.map((filter, index) => {
        const Icon = filter.icon;
        const isActive = activeFilters.includes(filter.id);
        
        return (
          <motion.button
            key={filter.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => toggleFilter(filter.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
              isActive
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card hover:border-primary/50 text-foreground"
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-sm font-medium">{filter.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
};

export default FilterChips;
