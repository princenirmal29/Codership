type NewProjectButtonProps = {
  onClick: () => void;
};

export default function NewProjectButton({
  onClick,
}: NewProjectButtonProps) {
  return (
    <button
      onClick={onClick}
      className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
    >
      + New Project
    </button>
  );
}