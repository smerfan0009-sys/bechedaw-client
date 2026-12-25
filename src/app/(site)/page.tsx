import CategoriesPage from "@/components/home/Categories";
import { ChatWidget } from "@/components/ai-assistant/ChatWidget";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-[#0E1713]">
      <main className="flex flex-1 w-full max-w-screen-2xl flex-col gap-12 py-16 md:py-24 px-6 md:px-10 bg-white dark:bg-[#0E1713]">
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left gap-4 max-w-3xl">
          <h1 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-6xl lg:text-7xl">
            Welcome to Bechedaw!
          </h1>
          <p className="text-base sm:text-lg leading-7 text-zinc-600 dark:text-zinc-400">
            This is a sample Next.js application with TypeScript, Tailwind CSS,
            and NextAuth.js for authentication.
          </p>
        </div>

        <div className="w-full" id="categories">
          <CategoriesPage />
        </div>
      </main>
      <ChatWidget />
    </div>
  );
}
