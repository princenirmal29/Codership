import Button from "@/components/ui/Button";
import { Plus } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="flex items-start justify-between">
      {/* Left Side */}
      <div>
        <h1 className="text-[32px] font-bold leading-10 text-neutral-900">
          Good Morning, Prince
        </h1>

        <p className="mt-2 text-base leading-6 text-neutral-500">
          Manage your software projects efficiently.
        </p>
      </div>

      {/* Right Side */}
      <Button leftIcon={<Plus size={18} />}>
        Create Project
      </Button>
    </section>
  );
}