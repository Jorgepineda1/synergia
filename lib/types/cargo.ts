import type { Area } from "@/lib/types/user";

export type Cargo = {
  id: number;
  name: string;
  description: string | null;
  state: boolean;
  es_operado?: boolean;
  area: Area;
};
