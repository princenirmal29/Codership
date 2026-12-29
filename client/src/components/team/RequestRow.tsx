import Button from "@/components/ui/Button";
import type { RequestDecision, RequestKind, RequestStatus } from "@/types/team";

export default function RequestRow({ name, kind, status, date, canDecide, active, busy, onDecision }: {
  name: string;
  kind: RequestKind;
  status: RequestStatus;
  date: string;
  canDecide: boolean;
  active: boolean;
  busy: boolean;
  onDecision: (decision: RequestDecision) => void;
}) {
  const statusStyle = status === "ACCEPTED" ? "bg-green-100 text-green-700"
    : status === "PENDING" ? "bg-amber-100 text-amber-800" : "bg-gray-100 text-gray-700";
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4">
      <div className="min-w-0">
        <p className="break-words font-medium text-gray-900">{name}</p>
        <p className="mt-1 text-sm text-gray-500">{kind === "INVITATION" ? "Invitation" : "Join request"} · {new Date(date).toLocaleDateString()}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle}`}>{status}</span>
        {status === "PENDING" && (canDecide ? <>
          <Button type="button" size="sm" disabled={busy || !active} onClick={() => onDecision("ACCEPTED")}>Accept</Button>
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => onDecision("REJECTED")}>Reject</Button>
        </> : <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => onDecision("CANCELLED")}>Cancel request</Button>)}
      </div>
    </li>
  );
}
