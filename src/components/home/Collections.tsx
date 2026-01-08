import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";

interface CollectionsProps {
  location: string;
}

const collections = [
  {
    id: 1,
    title: "Pocket Friendly",
    count: 6,
    image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=500&fit=crop",
  },
  {
    id: 2,
    title: "Family Dining",
    count: 8,
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=500&fit=crop",
  },
  {
    id: 3,
    title: "Street Food",
    count: 12,
    image: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400&h=500&fit=crop",
  },
  {
    id: 4,
    title: "Cafe Culture",
    count: 5,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=500&fit=crop",
  },
];

const Collections = ({ location }: CollectionsProps) => {
  return (
    <section className="py-10">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
            Collections
          </h2>
          <p className="text-muted-foreground">
            Explore curated lists of top restaurants, cafes, pubs, and bars in {location}, based on trends
          </p>
        </div>
        <Link
          to="/menu"
          className="hidden md:flex items-center gap-1 text-primary hover:text-primary/80 font-medium transition-colors"
        >
          All collections in {location}
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {collections.map((collection, index) => (
          <motion.div
            key={collection.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Link
              to="/menu"
              className="group relative block aspect-[4/5] rounded-xl overflow-hidden"
            >
              <img
                src={collection.image}
                alt={collection.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-white font-semibold text-lg mb-1">
                  {collection.title}
                </h3>
                <p className="text-white/80 text-sm flex items-center gap-1">
                  {collection.count} Places
                  <ChevronRight className="w-4 h-4" />
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <Link
        to="/menu"
        className="mt-4 md:hidden flex items-center justify-center gap-1 text-primary font-medium"
      >
        All collections in {location}
        <ChevronRight className="w-4 h-4" />
      </Link>
    </section>
  );
};

export default Collections;
