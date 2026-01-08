import { motion } from "framer-motion";
import { UtensilsCrossed, Truck } from "lucide-react";

interface ServiceTabsProps {
  activeTab: "dining" | "delivery";
  onTabChange: (tab: "dining" | "delivery") => void;
}

const ServiceTabs = ({ activeTab, onTabChange }: ServiceTabsProps) => {
  const tabs = [
    {
      id: "dining" as const,
      label: "Dining Out",
      icon: UtensilsCrossed,
    },
    {
      id: "delivery" as const,
      label: "Delivery",
      icon: Truck,
    },
  ];

  return (
    <div className="flex gap-8">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="relative flex items-center gap-3 pb-4 group"
          >
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                isActive ? "bg-primary/10" : "bg-secondary group-hover:bg-secondary/80"
              }`}
            >
              <Icon
                className={`w-6 h-6 transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                }`}
              />
            </div>
            <span
              className={`font-medium text-lg transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
              }`}
            >
              {tab.label}
            </span>
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default ServiceTabs;
