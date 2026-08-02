import { avatarStyle, initials } from "@/lib/utils";

type AvatarProps = {
  name: string;
  hue: number;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-lg",
};

export function Avatar({ name, hue, size = "md" }: AvatarProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] ${sizes[size]}`}
      style={avatarStyle(hue)}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}
