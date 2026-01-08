import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import LocationSelector from "./LocationSelector";
import ServiceTabs from "./ServiceTabs";
import { motion } from "framer-motion";

interface HeroProps {
  location: string;
  onLocationChange: (location: string) => void;
  activeTab: "dining" | "delivery";
  onTabChange: (tab: "dining" | "delivery") => void;
}

const Hero = ({ location, onLocationChange, activeTab, onTabChange }: HeroProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <section className="border-b border-border bg-background">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="py-4 text-sm text-muted-foreground"
        >
          <span>Home</span>
          <span className="mx-2">/</span>
          <span>India</span>
          <span className="mx-2">/</span>
          <span className="text-foreground">{location} Restaurants</span>
        </motion.div>

        {/* Location & Search Row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-4 mb-6"
        >
          <LocationSelector
            selectedLocation={location}
            onLocationChange={onLocationChange}
          />
          <div className="flex-1 relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search for restaurant, cuisine or a dish"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-4 py-3 h-12 bg-card border-border rounded-xl text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </motion.div>

        {/* Service Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <ServiceTabs activeTab={activeTab} onTabChange={onTabChange} />
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
