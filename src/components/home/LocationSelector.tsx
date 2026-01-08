import { useState } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

const locations = [
  "Delhi NCR",
  "Mumbai",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Jaipur",
  "Lucknow",
  "Meerut",
];

interface LocationSelectorProps {
  selectedLocation: string;
  onLocationChange: (location: string) => void;
}

const LocationSelector = ({ selectedLocation, onLocationChange }: LocationSelectorProps) => {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-2 text-foreground hover:bg-secondary px-3 py-2 h-auto"
        >
          <MapPin className="w-5 h-5 text-primary" />
          <span className="font-medium">{selectedLocation}</span>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-2" align="start">
        <div className="space-y-1">
          {locations.map((location) => (
            <button
              key={location}
              onClick={() => {
                onLocationChange(location);
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                selectedLocation === location
                  ? "bg-primary/10 text-primary font-medium"
                  : "hover:bg-secondary text-foreground"
              }`}
            >
              {location}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default LocationSelector;
