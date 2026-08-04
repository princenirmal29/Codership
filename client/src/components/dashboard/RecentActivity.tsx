import Avatar from "@/components/ui/Avatar";

const activities = [
  {
    name: "Anne Hathaway",
    action: "added Mike to Team",
    time: "1 hour ago",
  },
  {
    name: "James Carter",
    action: "created Project Alpha",
    time: "5 mins ago",
  },
  {
    name: "Prince",
    action: "completed Homepage UI",
    time: "2 mins ago",
  },
];

export default function RecentActivity() {
  return (
    <div className="rounded-2xl border border-neutral-300 bg-card p-6 shadow-sm">

      <h2 className="mb-6 text-lg font-semibold">
        Recent Activity
      </h2>

      <div className="space-y-5">

        {activities.map((activity) => (
          <div
            key={activity.name + activity.time}
            className="flex items-start gap-3"
          >
            <Avatar initials={activity.name.slice(0, 2)} size="sm" />

            <div>

              <p className="text-sm">

                <span className="font-semibold">
                  {activity.name}
                </span>{" "}

                {activity.action}

              </p>

              <p className="text-xs text-neutral-500">
                {activity.time}
              </p>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
}