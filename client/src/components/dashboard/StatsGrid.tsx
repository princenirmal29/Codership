import { Check, FolderOpen, Users, TrendingUp } from "lucide-react";
import StatCard from "./StatCard";

export default function StatsGrid() {
    return (
        <section className="grid grid-cols-4 gap-6">
            <StatCard
                title="Tasks"
                value="184"
                change="+8%"
                description="+18 this week"
                icon={Check}
                theme="primary"
            />

            <StatCard
                title="Completion"
                value="78%"
                change="+4%"
                description="+14 this week"
                icon={TrendingUp}
                theme="warning"
            />

            <StatCard
                title="Members"
                value="14"
                change="+2%"
                description="+3 this week"
                icon={Users}
                theme="purple"
            />
            <StatCard
                title="Total Projects"
                value="24"
                change="+12%"
                description="+2 this week"
                icon={FolderOpen}
                theme="primary"
            />
        </section>
    );
}