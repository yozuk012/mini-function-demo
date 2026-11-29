import Tes1 from '@/components/Tes1';
import Tes2 from '@/components/Tes2';

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-100 px-4 py-8 text-zinc-900">
      <div className="mx-auto max-w-5xl space-y-10">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">
            Test Mini Function
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Pengujian seluruh fungsi dari folder <code>src/lib</code> (Tes 1:
            Client-Side, Tes 2: Server-Side).
          </p>
        </header>

        <Tes1 />
        <Tes2 />
      </div>
    </main>
  );
}