import { NewsCalculatorForm } from "@/components/NewsCalculatorForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto w-full max-w-[834px] px-6 pt-16 pb-16 sm:px-10 lg:px-[215px] lg:pt-[99px] lg:pb-[99px]">
        <div className="mx-auto w-full max-w-[404px] space-y-[40px] lg:mx-0">
          <NewsCalculatorForm />
        </div>
      </div>
    </main>
  );
}
