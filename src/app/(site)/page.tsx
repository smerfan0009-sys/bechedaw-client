import { Suspense } from "react";

import CategoriesPage from "@/components/home/Categories";
import { ChatWidget } from "@/components/ai-assistant/ChatWidget";
import Hero from "@/components/home/Hero";
import { getHeroData } from "@/lib/hero-data";
import FeaturedListings from "@/components/home/FeaturedListings";
import HowItWorks from "@/components/home/HowItWorks";
import PopularCategories from "@/components/home/PopularCategories";
import WhyChoose from "@/components/home/WhyChoose";
import CTA from "@/components/home/CTA";
import Testimonials from "@/components/home/Testimonials";

async function HeroContent() {
  const { categories } = await getHeroData();

  return <Hero categories={categories} />;
}

function HeroFallback() {
  return (
    <div
      className="h-[360px] w-full animate-pulse rounded-3xl bg-zinc-100 dark:bg-[#14231C]"
      aria-hidden="true"
    />
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 font-sans dark:bg-[#0E1713]">
      <main className="flex w-full max-w-screen-2xl flex-1 flex-col gap-12 bg-white px-6 py-16 dark:bg-[#0E1713] md:px-10 md:py-24">
        <Suspense fallback={<HeroFallback />}>
          <HeroContent />
        </Suspense>

        <FeaturedListings />

        <section id="categories" className="w-full scroll-mt-24">
          <CategoriesPage />
        </section>

        <HowItWorks />

        <PopularCategories />

        <WhyChoose />

        <CTA />

        <Testimonials />
      </main>

      <ChatWidget />
    </div>
  );
}