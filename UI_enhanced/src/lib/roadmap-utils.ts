export type ResultStatus =
  | "no-credits"
  | "impossible"
  | "very-hard"
  | "hard"
  | "achievable"
  | "achieved";

export function getResultStatus(
  requiredGPA: number,
  totalEffortCredits: number,
  _currentGPA: number,
  _targetGPA: number
): ResultStatus {
  void _currentGPA;
  void _targetGPA;

  // 1. Target already met (including improvements from locked retakes)
  if (requiredGPA <= 0) return "achieved";
  
  // 2. Impossible to reach even with 4.0 in all future credits
  if (requiredGPA > 4.0) return "impossible";
  
  // 3. No credits left to work with, but target not yet met
  if (totalEffortCredits === 0 && requiredGPA > 0) return "no-credits";

  // 4. Feasibility levels
  if (requiredGPA > 3.7) return "very-hard";
  if (requiredGPA > 3.2) return "hard";
  return "achievable";
}

export function getStatusTextColor(status: ResultStatus): string {
  const map: Record<ResultStatus, string> = {
    "no-credits": "text-rose-500 dark:text-rose-400",
    "impossible": "text-orange-600 dark:text-orange-400",
    "very-hard": "text-amber-500 dark:text-amber-400",
    "hard": "text-blue-500 dark:text-blue-400",
    "achievable": "text-emerald-500 dark:text-emerald-400",
    "achieved": "text-emerald-500 dark:text-emerald-400",
  };
  return map[status];
}

export function getStatusBorderColor(status: ResultStatus): string {
  const map: Record<ResultStatus, string> = {
    "no-credits": "border-rose-100 dark:border-rose-500/25",
    "impossible": "border-orange-100 dark:border-orange-500/25",
    "very-hard": "border-amber-100 dark:border-amber-500/25",
    "hard": "border-blue-100 dark:border-blue-500/25",
    "achievable": "border-emerald-100 dark:border-emerald-500/25",
    "achieved": "border-emerald-100 dark:border-emerald-500/25",
  };
  return map[status];
}

export function isStatusNegative(status: ResultStatus): boolean {
  return status === "no-credits" || status === "impossible";
}

export function getStatusLabel(status: ResultStatus, maxPossibleGPA: number): string {
  switch (status) {
    case "no-credits":  return "Cần thêm môn học lại";
    case "impossible":  return `Cần học cải thiện • GPA tối đa hiện tại: ${maxPossibleGPA.toFixed(2)}`;
    case "very-hard":   return "Cần nỗ lực cực kỳ lớn";
    case "hard":        return "Đòi hỏi tập trung cao";
    case "achieved":    return "Đã đạt mục tiêu đề ra";
    case "achievable":  return "Khá khả thi, hãy duy trì";
    default: return "";
  }
}

export function getDisplayGPA(status: ResultStatus, requiredGPA: number): string {
  if (status === "no-credits") return "CẦN THÊM";
  if (status === "achieved") return "ĐẠT";
  if (status === "impossible" || requiredGPA === Infinity || requiredGPA > 4.0) return "CẦN CẢI THIỆN";
  return requiredGPA.toFixed(2);
}

export function getDisplayLabel(status: ResultStatus): string {
  return status === "no-credits" ? "Yêu cầu hành động" : "GPA Cần đạt trung bình";
}
