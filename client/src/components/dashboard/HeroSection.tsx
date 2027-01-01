import Button from "@/components/ui/Button";
import { Plus, RefreshCw } from "lucide-react";

export default function HeroSection({ fullName, loading, onCreate, onRefresh }: {
  fullName: string; loading: boolean; onCreate: () => void; onRefresh: () => void;
}) {
  return (
    <section className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-[32px] font-bold leading-10 text-neutral-900">Welcome, {fullName}</h1>
        <p className="mt-2 text-base leading-6 text-neutral-500">Manage your projects and track your team&apos;s work.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={loading} onClick={onRefresh} leftIcon={<RefreshCw size={16} />}>Refresh dashboard</Button>
        <Button type="button" onClick={onCreate} leftIcon={<Plus size={18} />}>Create Project</Button>
      </div>
    </section>
  );
}
