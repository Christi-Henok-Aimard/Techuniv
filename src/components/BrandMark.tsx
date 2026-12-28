import Image from "next/image";
import techunivMark from "@/app/icon.jpg";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <Image
      src={techunivMark}
      alt=""
      aria-hidden="true"
      className={`rounded-xl object-cover shadow-sm ${className}`}
    />
  );
}
