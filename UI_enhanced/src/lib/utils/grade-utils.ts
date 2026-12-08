/**
 * Returns Tailwind CSS classes for color-coding grades based on the HUFLIT scale.
 * @param grade - The letter grade (e.g., 'A+', 'B', 'F')
 */
export function getGradeColorClass(grade: string): string {
  if (grade.startsWith("A")) return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 font-semibold";
  if (grade.startsWith("B")) return "bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 font-semibold";
  if (grade.startsWith("C")) return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300 font-semibold";
  if (grade.startsWith("D")) return "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300 font-semibold";
  if (grade === "F") return "bg-red-100 text-red-700 dark:bg-rose-500/15 dark:text-rose-300 font-semibold";
  return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
}
