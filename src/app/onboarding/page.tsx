import OnboardingFlow from "@/components/onboarding/OnboardingFlow";

export default function OnboardingPage() {
  return (
    <main className="container mx-auto py-10">
      <h1 className="text-4xl font-bold text-center mb-8">Let's Personalize Your Learning Path</h1>
      <OnboardingFlow />
    </main>
  );
}