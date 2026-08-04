import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen">

      {/* Left Panel */}

      <section className="flex w-[45%] flex-col justify-center bg-primary px-20 text-white">

        {/* Logo */}

        <div className="mb-12 flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-white/20" />

          <h1 className="text-3xl font-bold">
            Codership
          </h1>
        </div>

        {/* Heading */}

        <h2 className="max-w-md text-display font-bold leading-display">
          Build Software Smarter
        </h2>

        {/* Description */}

        <p className="mt-6 max-w-md text-lg leading-8 text-white/80">
          Manage projects, collaborate with your team,
          and deliver software faster from one modern
          workspace.
        </p>

        {/* Illustration Placeholder */}

        <div className="mt-16 flex h-72 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
          <span className="text-white/60">
            Illustration
          </span>
        </div>

      </section>

      {/* Right Panel */}

      <section className="flex w-[55%] items-center justify-center bg-background p-10">

        {children}

      </section>

    </main>
  );
}