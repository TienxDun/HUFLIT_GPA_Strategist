export type FanpageCategory = "school" | "union" | "faculty" | "club" | "other";
export type CategoryMap<T extends string> = Record<T, { label: string; color: string }>;
