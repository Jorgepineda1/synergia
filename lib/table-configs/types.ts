export type TableFilterOption = {
  label: string;
  value: string;
};

export type TableSearchConfig<T> = {
  placeholder: string;
  matches: (row: T, query: string) => boolean;
};

export type TableSelectFilterConfig<T> = {
  id: string;
  label: string;
  type: "select";
  placeholder?: string;
  getValue: (row: T) => string | null | undefined;
  getOptions?: (rows: T[]) => TableFilterOption[];
  options?: TableFilterOption[];
};

export type TableBooleanFilterConfig<T> = {
  id: string;
  label: string;
  type: "boolean";
  checkboxLabel: string;
  getValue: (row: T) => boolean;
};

export type TableFilterConfig<T> =
  | TableSelectFilterConfig<T>
  | TableBooleanFilterConfig<T>;
