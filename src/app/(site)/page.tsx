import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-7xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div className="flex flex-col items-center gap-4 sm:items-start">
          <h1 className="text-5xl font-extrabold tracking-tight text-black dark:text-white sm:text-7xl">
            Welcome to Bechedaw!
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-400">
            This is a sample Next.js application with TypeScript, Tailwind CSS,
            and NextAuth.js for authentication.
          </p>
        </div>
      </main>
    </div>
  );
}