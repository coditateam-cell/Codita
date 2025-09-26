// src/app/page.tsx
import MainLayout from "@/components/layout/MainLayout";

export default function Home() {
  return (
    <MainLayout>
      <h1 className="text-3xl font-bold">Welcome to Mentora!</h1>
      <p className="mt-2">This is the main content area of the dashboard.</p>
    </MainLayout>
  );
}