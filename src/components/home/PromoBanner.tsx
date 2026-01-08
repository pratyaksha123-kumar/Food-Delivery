import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface PromoBannerProps {
  location: string;
}

const PromoBanner = ({ location }: PromoBannerProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-900 to-zinc-800"
    >
      <div className="grid md:grid-cols-2 gap-6">
        {/* Left Content */}
        <div className="p-8 md:p-10 flex flex-col justify-center">
          <p className="text-zinc-400 text-sm mb-2">Get up to</p>
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-1">
            50<span className="text-3xl">%</span> <span className="text-2xl font-normal">OFF</span>
          </h2>
          <p className="text-zinc-400 text-sm mb-6">
            on your dining bills with Foodify
          </p>
          <Link to="/menu" className="w-fit">
            <Button className="bg-primary hover:bg-primary/90 text-white">
              Check out all the restaurants
            </Button>
          </Link>
        </div>

        {/* Right Image */}
        <div className="relative h-48 md:h-auto">
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&h=400&fit=crop"
            alt="Restaurant dining"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-900/80 to-transparent md:from-zinc-900 md:via-transparent md:to-transparent" />
        </div>
      </div>
    </motion.div>
  );
};

export default PromoBanner;
