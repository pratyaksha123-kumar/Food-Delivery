import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/home/Hero";
import FilterChips from "@/components/home/FilterChips";
import Collections from "@/components/home/Collections";
import PromoBanner from "@/components/home/PromoBanner";
import RestaurantSection from "@/components/home/RestaurantSection";
import WhyChooseUs from "@/components/home/WhyChooseUs";

const Index = () => {
  const [location, setLocation] = useState("Delhi NCR");
  const [activeTab, setActiveTab] = useState<"dining" | "delivery">("dining");

  return (
    <>
      <Helmet>
        <title>Foodify - Fast • Fresh • Food at your Doorstep</title>
        <meta
          name="description"
          content="Order delicious food from your favorite restaurants. Fast delivery, fresh meals, and amazing taste. Pizza, burgers, sushi, and more!"
        />
      </Helmet>

      <div className="min-h-screen bg-background">
        <Navbar />
        <main>
          <Hero
            location={location}
            onLocationChange={setLocation}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
          
          <div className="container mx-auto px-4">
            {/* Filter Chips */}
            <div className="py-6">
              <FilterChips />
            </div>

            {/* Collections Section */}
            <Collections location={location} />

            {/* Promo Banner */}
            <div className="py-6">
              <PromoBanner location={location} />
            </div>

            {/* Restaurants Section */}
            <RestaurantSection location={location} />
          </div>

          <WhyChooseUs />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
