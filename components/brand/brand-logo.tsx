import Image from "next/image";

export function BrandLogo({
  compact = false
}: {
  compact?: boolean;
}) {
  if (compact) {
    return (
      <Image
        src="/brand/light/logo-icon-64.png"
        alt="Sinergia Financiera"
        width={34}
        height={34}
        priority
      />
    );
  }

  return (
    <Image
      src="/brand/light/logo-full-w384.png"
      alt="Sinergia Financiera"
      width={192}
      height={186}
      priority
    />
  );
}
