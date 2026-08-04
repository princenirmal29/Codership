import Image from "next/image";
import clsx from "clsx";

type AvatarProps = {
  src?: string;
  alt?: string;
  initials?: string;
  size?: "sm" | "md" | "lg" | "xl";
};

export default function Avatar({
  src,
  alt = "Avatar",
  initials = "U",
  size = "md",
}: AvatarProps) {
  const sizes = {
    sm: "h-7 w-7 text-[10px]",
    md: "h-10 w-10",
    lg: "h-12 w-12",
    xl: "h-16 w-16",
  };

  if (src) {
    return (
      <div
        className={clsx(
          "relative overflow-hidden rounded-full bg-gray-200",
          sizes[size]
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={clsx(
        "flex items-center justify-center rounded-full bg-[#DBEAFE] font-semibold text-[#2563EB]",
        sizes[size]
      )}
    >
      {initials}
    </div>
  );
}