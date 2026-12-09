
import AnnouncementBar from "./components/layout/AnnouncementBar";
import Header from "./components/layout/Header";
import HeroSection from "./components/layout/HeroSection";
import CategorySection from "./components/layout/CategorySection";
import FeaturedProducts from "./components/layout/FeaturedProducts";
import PromoBanners from "./components/layout/PromoBanners";
import BestSellers from "./components/layout/BestSellers";
import Newsletter from "./components/layout/Newsletter";
import Footer from "./components/layout/Footer";

function App() {
  return (
    <div id="top" className="min-h-screen bg-white">
      <AnnouncementBar />
      <Header />

      <main>
        <HeroSection />
        <CategorySection />
        <FeaturedProducts />
        <PromoBanners />
        <BestSellers />
        <Newsletter />
      </main>

      <Footer />
    </div>
  );
}

export default App;
