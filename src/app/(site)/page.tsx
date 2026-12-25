import CategoriesPage from "@/components/home/Categories";
import { ChatWidget } from "@/components/ai-assistant/ChatWidget";
import Hero from "@/components/home/Hero";
import { getHeroData } from "@/lib/hero-data";
import { Suspense } from "react";

export default async function Home() {
  const { categories, } = await getHeroData();

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-[#0E1713]">
      <main className="flex flex-1 w-full max-w-screen-2xl flex-col gap-12 py-16 md:py-24 px-6 md:px-10 bg-white dark:bg-[#0E1713]">
        <div className="w-full" id="categories">
          <Suspense fallback={<Hero categories={[]} />}>
            <Hero categories={categories} />
          </Suspense>
          <CategoriesPage />
        </div>
      </main>
      <ChatWidget />
    </div>
  );
}
