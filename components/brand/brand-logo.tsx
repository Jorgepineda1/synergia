import Image from "next/image";

export function BrandLogo({
  compact = false,
  priority = true,
  className = ""
}: {
  compact?: boolean;
  priority?: boolean;
  className?: string;
}) {
  if (compact) {
    return (
      <div className={`relative h-[34px] w-[34px] ${className}`}>
        <Image
          src="/brand/light/logo-icon-64.png"
          alt="Sinergia Financiera"
          width={34}
          height={34}
          priority={priority}
          className="block h-auto w-full dark:hidden"
        />
        <Image
          src="/brand/dark/logo-icon-64.png"
          alt="Sinergia Financiera"
          width={34}
          height={34}
          priority={priority}
          className="hidden h-auto w-full dark:block"
        />
      </div>
    );
  }

  return (
    <div className={`relative h-[186px] w-[192px] ${className}`}>
      <Image
        src="/brand/light/logo-full-w384.png"
        alt="Sinergia Financiera"
        width={192}
        height={186}
        priority={priority}
        className="block h-auto w-full dark:hidden"
      />
      <Image
        src="/brand/dark/logo-full-w384.png"
        alt="Sinergia Financiera"
        width={192}
        height={186}
        priority={priority}
        className="hidden h-auto w-full dark:block"
      />
    </div>
  );
}
