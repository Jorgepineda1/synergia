import Image from "next/image";

export function BrandLogo({
  compact = false
}: {
  compact?: boolean;
}) {
  if (compact) {
    return (
      <Image
        src="/brand/icon_mark.svg"
        alt="Onboarding Manager"
        width={34}
        height={34}
        priority
      />
    );
  }

  return (
    <Image
      src="/brand/logo.svg"
      alt="Onboarding Manager"
      width={100}
      height={100}
      priority
    />
  );
}
