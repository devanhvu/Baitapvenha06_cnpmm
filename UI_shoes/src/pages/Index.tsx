import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { HeroShowcaseSection } from "@/components/home/HeroShowcaseSection";
import { NewArrivalsGallerySection } from "@/components/home/NewArrivalsGallerySection";
import { TopSellersShowcaseSection } from "@/components/home/TopSellersShowcaseSection";
import { LimitedTimePromotionsSection } from "@/components/home/LimitedTimePromotionsSection";

export default function Index() {
  const sections = [
    { id: "hero-showcase", component: <HeroShowcaseSection /> },
    { id: "new-arrivals-gallery", component: <NewArrivalsGallerySection /> },
    { id: "top-sellers-showcase", component: <TopSellersShowcaseSection /> },
    {
      id: "limited-time-promotions",
      component: <LimitedTimePromotionsSection />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-sans flex flex-col">
      <Header />

      <main
        className="relative flex w-full flex-col items-start px-0 pb-0 flex-1"
        aria-label="Main content"
      >
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="w-full">
            {section.component}
          </section>
        ))}
      </main>

      <Footer />
    </div>
  );
}
