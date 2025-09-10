import TipCalculator from '@/components/tip-calculator';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 font-body">
      <div className="w-full max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-primary font-headline">
            TipSplit
          </h1>
          <p className="text-muted-foreground mt-2">
            The easiest way to split the bill.
          </p>
        </header>
        <TipCalculator />
      </div>
    </main>
  );
}
