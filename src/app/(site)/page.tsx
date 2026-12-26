import { Suspense } from "react";

import CategoriesPage from "@/components/home/Categories";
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
      className="h-[300px] w-full animate-pulse rounded-2xl bg-zinc-100 sm:h-[360px] sm:rounded-3xl dark:bg-[#14231C]"
      aria-hidden="true"
    />
  );
}

import styles from "./home.module.css";
import HomeMotion from "@/components/home/HomeMotion";

export default function Home() {
  return (
    <div className={styles.home}>
      <HomeMotion>
        <main className={styles.content}>
          <div className={styles.hero}>
            <Suspense fallback={<HeroFallback />}>
              <HeroContent />
            </Suspense>
          </div>
          <div className={styles.featured}><FeaturedListings /></div>
          <section id="categories" className={styles.categories}><CategoriesPage /></section>
          <div className={styles.how}><HowItWorks /></div>
          <div className={styles.popular}><PopularCategories /></div>
          <div className={styles.why}><WhyChoose /></div>
          <div className={styles.cta}><CTA /></div>
          <div className={styles.testimonials}><Testimonials /></div>
        </main>
      </HomeMotion>
    </div>
  );
}
