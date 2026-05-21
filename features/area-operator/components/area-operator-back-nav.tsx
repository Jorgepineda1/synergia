"use client";

import { useEffect, useState } from "react";

import { PageBackLink } from "@/components/ui/page-back-link";
import {
  AREA_OPERATOR_BACK_BUTTON_CLASS,
  AREA_OPERATOR_DEFAULT_RETURN,
  getAreaOperatorReturnPath,
  labelForReturnPath
} from "@/lib/area-operator/navigation";

type AreaOperatorBackNavProps = {
  className?: string;
};

function readReturnPath() {
  return getAreaOperatorReturnPath(AREA_OPERATOR_DEFAULT_RETURN);
}

export function AreaOperatorBackNav({ className }: AreaOperatorBackNavProps) {
  const [returnPath, setReturnPath] = useState(readReturnPath);

  useEffect(() => {
    setReturnPath(readReturnPath());
  }, []);

  return (
    <PageBackLink
      href={returnPath}
      label={labelForReturnPath(returnPath)}
      variant="corporate"
      className={className ?? AREA_OPERATOR_BACK_BUTTON_CLASS}
    />
  );
}
