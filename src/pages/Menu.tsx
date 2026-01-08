import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, X, Leaf, Flame, Star, DollarSign, RotateCcw } from "lucide-react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FoodCard from "@/components/food/FoodCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useMenuItems } from "@/hooks/useMenuItems";
import { useCategories } from "@/hooks/useCategories";

interface Filters {
  vegetarian: boolean;
  spicy: boolean;
  minPrice: number;
  maxPrice: number;
  minRating: number;
}

const defaultFilters: Filters = {
  vegetarian: false,
  spicy: false,
  minPrice: 0,
  maxPrice: 100,
  minRating: 0,
};

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("search") || ""
  );
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "All"
  );
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<Filters>(defaultFilters);

  const { data: categories = [], isLoading: categoriesLoading } = useCategories();
  const { data: menuItems = [], isLoading: itemsLoading } = useMenuItems();

  // Calculate price range from menu items
  const priceRange = useMemo(() => {
    if (menuItems.length === 0) return { min: 0, max: 100 };
    const prices = menuItems.map((item) => item.price);
    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, [menuItems]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.vegetarian) count++;
    if (filters.spicy) count++;
    if (filters.minPrice > priceRange.min) count++;
    if (filters.maxPrice < priceRange.max) count++;
    if (filters.minRating > 0) count++;
    return count;
  }, [filters, priceRange]);

  const filteredItems = useMemo(() => {
    let items = [...menuItems];

    if (selectedCategory && selectedCategory !== "All") {
      items = items.filter((item) => item.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          (item.description && item.description.toLowerCase().includes(query))
      );
    }

    // Apply advanced filters
    if (filters.vegetarian) {
      items = items.filter((item) => item.isVegetarian);
    }

    if (filters.spicy) {
      items = items.filter((item) => item.isSpicy);
    }

    items = items.filter(
      (item) => item.price >= filters.minPrice && item.price <= filters.maxPrice
    );

    if (filters.minRating > 0) {
      items = items.filter((item) => item.rating >= filters.minRating);
    }

    return items;
  }, [selectedCategory, searchQuery, menuItems, filters]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    if (category === "All") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", category);
    }
    setSearchParams(searchParams);
  };

  const resetFilters = () => {
    setFilters({
      ...defaultFilters,
      maxPrice: priceRange.max,
    });
  };

  const isLoading = categoriesLoading || itemsLoading;

  return (
    <>
      <Helmet>
        <title>Menu - Foodify | Order Your Favorite Food</title>
        <meta
          name="description"
          content="Browse our delicious menu. Pizza, burgers, Indian, Chinese, sushi, and more. Fast delivery guaranteed!"
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />

        <main className="container mx-auto px-4 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Our <span className="text-gradient">Menu</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Explore our wide selection of delicious dishes
            </p>
          </motion.div>

          {/* Search and Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col md:flex-row gap-4 mb-8"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search for food..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                </button>
              )}
            </div>
            <Button
              variant={showFilters ? "default" : "secondary"}
              onClick={() => setShowFilters(!showFilters)}
              className="relative"
            >
              <Filter className="w-5 h-5 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <Badge className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </motion.div>

          {/* Advanced Filters Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-8"
              >
                <div className="bg-card border border-border rounded-xl p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">Advanced Filters</h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={resetFilters}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reset
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Dietary Preferences */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-muted-foreground">Dietary</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="vegetarian" className="flex items-center gap-2 cursor-pointer">
                            <Leaf className="w-4 h-4 text-green-500" />
                            Vegetarian Only
                          </Label>
                          <Switch
                            id="vegetarian"
                            checked={filters.vegetarian}
                            onCheckedChange={(checked) =>
                              setFilters((prev) => ({ ...prev, vegetarian: checked }))
                            }
                          />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label htmlFor="spicy" className="flex items-center gap-2 cursor-pointer">
                            <Flame className="w-4 h-4 text-orange-500" />
                            Spicy
                          </Label>
                          <Switch
                            id="spicy"
                            checked={filters.spicy}
                            onCheckedChange={(checked) =>
                              setFilters((prev) => ({ ...prev, spicy: checked }))
                            }
                          />
                        </div>
                      </div>
                    </div>

                    {/* Price Range */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <DollarSign className="w-4 h-4" />
                        Price Range
                      </h4>
                      <div className="space-y-3">
                        <Slider
                          value={[filters.minPrice, filters.maxPrice]}
                          onValueChange={([min, max]) =>
                            setFilters((prev) => ({ ...prev, minPrice: min, maxPrice: max }))
                          }
                          min={priceRange.min}
                          max={priceRange.max}
                          step={1}
                          className="w-full"
                        />
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>${filters.minPrice}</span>
                          <span>${filters.maxPrice}</span>
                        </div>
                      </div>
                    </div>

                    {/* Rating Filter */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Star className="w-4 h-4" />
                        Minimum Rating
                      </h4>
                      <div className="flex gap-2 flex-wrap">
                        {[0, 3, 3.5, 4, 4.5].map((rating) => (
                          <Button
                            key={rating}
                            variant={filters.minRating === rating ? "default" : "secondary"}
                            size="sm"
                            onClick={() =>
                              setFilters((prev) => ({ ...prev, minRating: rating }))
                            }
                            className="rounded-full"
                          >
                            {rating === 0 ? (
                              "Any"
                            ) : (
                              <>
                                {rating}
                                <Star className="w-3 h-3 ml-1 fill-current" />
                              </>
                            )}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Active Filters Summary */}
                    <div className="space-y-4">
                      <h4 className="text-sm font-medium text-muted-foreground">Active Filters</h4>
                      <div className="flex flex-wrap gap-2">
                        {filters.vegetarian && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Leaf className="w-3 h-3" />
                            Vegetarian
                            <button
                              onClick={() =>
                                setFilters((prev) => ({ ...prev, vegetarian: false }))
                              }
                              className="ml-1 hover:text-destructive"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        )}
                        {filters.spicy && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Flame className="w-3 h-3" />
                            Spicy
                            <button
                              onClick={() =>
                                setFilters((prev) => ({ ...prev, spicy: false }))
                              }
                              className="ml-1 hover:text-destructive"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        )}
                        {filters.minRating > 0 && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            {filters.minRating}+
                            <button
                              onClick={() =>
                                setFilters((prev) => ({ ...prev, minRating: 0 }))
                              }
                              className="ml-1 hover:text-destructive"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        )}
                        {(filters.minPrice > priceRange.min ||
                          filters.maxPrice < priceRange.max) && (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            ${filters.minPrice}-${filters.maxPrice}
                            <button
                              onClick={() =>
                                setFilters((prev) => ({
                                  ...prev,
                                  minPrice: priceRange.min,
                                  maxPrice: priceRange.max,
                                }))
                              }
                              className="ml-1 hover:text-destructive"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        )}
                        {activeFilterCount === 0 && (
                          <span className="text-sm text-muted-foreground">No filters applied</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Categories */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-wrap gap-2 mb-8"
          >
            <Button
              variant={selectedCategory === "All" ? "default" : "secondary"}
              onClick={() => handleCategoryChange("All")}
              size="sm"
              className="rounded-full"
            >
              All
            </Button>
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.name ? "default" : "secondary"}
                onClick={() => handleCategoryChange(category.name)}
                size="sm"
                className="rounded-full"
              >
                <span className="mr-1">{category.icon}</span>
                {category.name}
              </Button>
            ))}
          </motion.div>

          {/* Results Count */}
          <p className="text-muted-foreground mb-6">
            Showing {filteredItems.length} items
            {selectedCategory !== "All" && ` in ${selectedCategory}`}
          </p>

          {/* Food Grid */}
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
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
          ) : filteredItems.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredItems.map((item, index) => (
                <FoodCard key={item.id} item={item} index={index} />
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <p className="text-6xl mb-4">🍽️</p>
              <h3 className="text-xl font-semibold mb-2">No dishes found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search or filter
              </p>
            </motion.div>
          )}
        </main>

        <Footer />
      </div>
    </>
  );
};

export default Menu;
