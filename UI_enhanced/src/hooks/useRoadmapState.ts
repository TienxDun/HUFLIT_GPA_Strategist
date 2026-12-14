"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  calculateTargetResult,
  generateGradeCombinations,
  generateScenarioText,
  generateRetakeSuggestions,
  calculateManualGPA,
  findGradeInfo,
  type GradeCombination,
  type RetakeSuggestion,
} from "@/lib/gpa-engine";
import { getResultStatus, type ResultStatus } from "@/lib/roadmap-utils";

const MANUAL_STORAGE_KEY = "huflit-manual-gpa-state";
const ROADMAP_STORAGE_KEY = "huflit-roadmap-state";

export interface RetakeItem {
  id: string;
  oldGrade: number;
  credits: number;
  name?: string;
  targetGrade?: number;
}

export interface InitialRoadmapData {
  gpa: number;
  credits: number;
  totalPoints?: number;
  targetGPA?: number;
  remainingCredits?: number;
  pendingRetakes?: RetakeItem[];
}

export interface RoadmapState {
  currentGPA: number;
  currentCredits: number;
  exactPoints?: number;
  targetGPA: number;
  remainingCredits: number;
  retakes: RetakeItem[];
}

export interface RoadmapActions {
  setCurrentGPA(v: number): void;
  setCurrentCredits(v: number): void;
  setTargetGPA(v: number): void;
  setRemainingCredits(v: number): void;
  setTotalGraduationCredits(total: number): void;
  syncFromManual(): void;
  addRetake(): void;
  removeRetake(id: string): void;
  updateRetake(id: string, field: string, value: unknown): void;
  addRetakesFromSuggestion(suggestion: RetakeSuggestion): void;
  toggleRetakeFromManual(course: { name: string; credits: number; grade: string }): void;
}

export interface RoadmapComputed {
  result: ReturnType<typeof calculateTargetResult>;
  maxPossibleGPA: number;
  combinations: GradeCombination[];
  scenarioText: string;
  retakeSuggestions: RetakeSuggestion[];
  status: ResultStatus;
  hasManualData: boolean;
  missingScenarios: { label: string; credits: number; gainPerCredit: number }[];
  manualImprovableCourses: { name: string; credits: number; grade: string; gpa: number }[];
  totalPointsGap: number;
}

function loadSavedState(): Partial<RoadmapState> | null {
  try {
    const saved = localStorage.getItem(ROADMAP_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch { }
  return null;
}

export function useRoadmapState(initialData?: InitialRoadmapData | null) {
  const saved = loadSavedState();

  const [currentGPA, setCurrentGPA] = useState<number>(
    initialData?.gpa ?? saved?.currentGPA ?? 0
  );
  const [currentCredits, setCurrentCredits] = useState<number>(
    initialData?.credits ?? saved?.currentCredits ?? 0
  );
  const [exactPoints, setExactPoints] = useState<number | undefined>(
    initialData?.totalPoints ?? saved?.exactPoints ?? undefined
  );
  const [targetGPA, setTargetGPA] = useState<number>(saved?.targetGPA ?? 0);
  const [remainingCredits, setRemainingCredits] = useState<number>(
    initialData?.remainingCredits ?? saved?.remainingCredits ?? 0
  );
  const [retakes, setRetakes] = useState<RetakeItem[]>(
    initialData?.pendingRetakes ?? saved?.retakes ?? []
  );
  const [manualVersion, setManualVersion] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => { setIsLoaded(true); }, []);

  useEffect(() => {
    if (!isLoaded) return;
    const timeoutId = setTimeout(() => {
      try {
        localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify({
          currentGPA, currentCredits, exactPoints, targetGPA, remainingCredits, retakes,
        }));
      } catch {
        // Ignore storage quota / restricted context errors
      }
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [isLoaded, currentGPA, currentCredits, exactPoints, targetGPA, remainingCredits, retakes]);

  // Listen for manual data changes
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === MANUAL_STORAGE_KEY) {
        setManualVersion(v => v + 1);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!initialData) return;
    setCurrentGPA(initialData.gpa);
    setCurrentCredits(initialData.credits);
    if (initialData.totalPoints !== undefined) {
      setExactPoints(initialData.totalPoints);
    }
    const rem = initialData.remainingCredits && initialData.remainingCredits > 0
      ? initialData.remainingCredits
      : Math.max(0, 135 - initialData.credits);
    setRemainingCredits(rem);
    setRetakes(initialData.pendingRetakes || []);
    
    if (initialData.targetGPA !== undefined && initialData.targetGPA > 0) {
      setTargetGPA(initialData.targetGPA);
    } else {
      const milestones = [2.0, 2.5, 3.2, 3.6];
      const nextTarget = milestones.find(m => m > initialData.gpa) || 0;
      setTargetGPA(nextTarget);
    }
  }, [initialData]);

  const handleSetCurrentGPA = useCallback((v: number) => {
    setCurrentGPA(v);
    setExactPoints(undefined);
  }, []);

  const handleSetCurrentCredits = useCallback((v: number) => {
    setCurrentCredits(v);
    setExactPoints(undefined);
  }, []);

  const result = useMemo(
    () => calculateTargetResult(currentGPA, currentCredits, targetGPA, remainingCredits, retakes, exactPoints),
    [currentGPA, currentCredits, targetGPA, remainingCredits, retakes, exactPoints]
  );

  const maxPossibleGPA = useMemo(() => {
    if (!result || result.totalFutureCredits === 0) return currentGPA;
    const pointsToReplace = retakes.reduce((acc, r) => acc + r.oldGrade * r.credits, 0);
    const basePoints = (exactPoints !== undefined && exactPoints > 0) ? exactPoints : currentGPA * currentCredits;
    const effectiveCurrentPoints = basePoints - pointsToReplace;
    const fixedTargetPoints = retakes
      .filter(r => r.targetGrade !== undefined)
      .reduce((acc, r) => acc + r.targetGrade! * r.credits, 0);
    const maxEffortPoints = result.totalEffortCredits * 4.0;
    return (effectiveCurrentPoints + fixedTargetPoints + maxEffortPoints) / result.totalFutureCredits;
  }, [currentGPA, currentCredits, retakes, result, exactPoints]);

  const combinations = useMemo(() => {
    if (result.requiredGPA > 4.0 || result.requiredGPA <= 0) return [];
    return generateGradeCombinations(result.totalEffortCredits, result.requiredPoints);
  }, [result]);

  const scenarioText = useMemo(() => {
    const isImpossible = result.requiredGPA > 4.0 ||
      (result.totalEffortCredits === 0 && currentGPA < targetGPA);
    const combo = combinations.length > 0 ? combinations[0] : null;
    return generateScenarioText(combo, result.totalEffortCredits, isImpossible);
  }, [combinations, result, currentGPA, targetGPA]);

  const retakeSuggestions = useMemo(() => {
    if (result.requiredGPA <= 4.0) return [];
    const saved = localStorage.getItem(MANUAL_STORAGE_KEY);
    if (!saved) return [];
    try {
      const { semesters } = JSON.parse(saved);
      const deficit = result.requiredPoints - 4.0 * result.totalEffortCredits;
      return generateRetakeSuggestions(deficit, targetGPA, semesters);
    } catch { return []; }
  }, [result, targetGPA, manualVersion]);

  const status = useMemo(
    () => getResultStatus(result.requiredGPA, result.totalEffortCredits, currentGPA, targetGPA),
    [result, currentGPA, targetGPA]
  );

  const hasManualData = useMemo(() => {
    if (typeof window === "undefined") return false;
    const saved = localStorage.getItem(MANUAL_STORAGE_KEY);
    if (!saved) return false;
    try {
      const data = JSON.parse(saved);
      return data && data.semesters && data.semesters.length > 0;
    } catch { return false; }
  }, [manualVersion]);

  const missingScenarios = useMemo(() => {
    // If target is already met, no missing scenarios
    if (result.requiredGPA <= 4.0 && result.requiredGPA >= 0) return [];

    // Even if future credits are 0, we can calculate a deficit based on current cumulative GPA vs target
    const targetPointsAtGraduation = targetGPA * result.totalFutureCredits;
    const maxPossiblePointsAtGraduation = maxPossibleGPA * result.totalFutureCredits;
    
    // The deficit is how many total grade points we are missing to hit the target at graduation
    const pointsGap = targetPointsAtGraduation - maxPossiblePointsAtGraduation;
    
    if (pointsGap <= 0) return [];

    // Different retake strategies
    const strategies = [
      { label: "D lên A", gain: 3.0 },
      { label: "D+ lên A", gain: 2.5 },
      { label: "C lên A", gain: 2.0 },
      { label: "C+ lên A", gain: 1.5 },
    ];

    return strategies.map(s => ({
      label: s.label,
      credits: Math.ceil(pointsGap / s.gain),
      gainPerCredit: s.gain,
    })).filter(s => s.credits > 0);
  }, [result, targetGPA, maxPossibleGPA]);

  const totalPointsGap = useMemo(() => {
    if (result.requiredGPA <= 4.0 && result.requiredGPA >= 0) return 0;
    const targetPoints = targetGPA * result.totalFutureCredits;
    const maxPossiblePoints = maxPossibleGPA * result.totalFutureCredits;
    return Math.max(0, targetPoints - maxPossiblePoints);
  }, [result, targetGPA, maxPossibleGPA]);

  const manualImprovableCourses = useMemo(() => {
    if (typeof window === "undefined") return [];
    const saved = localStorage.getItem(MANUAL_STORAGE_KEY);
    if (!saved) return [];
    try {
      const { semesters } = JSON.parse(saved);
      const latestCourses = new Map<string, { name: string; credits: number; grade: string; gpa: number }>();

      semesters.forEach((sem: any) => {
        sem.courses.forEach((c: any) => {
          const gInfo = findGradeInfo(c.grade);
          if (gInfo) {
            const key = c.equivalentName || c.name;
            latestCourses.set(key, {
              name: key,
              credits: c.credits,
              grade: c.grade,
              gpa: gInfo.gpa
            });
          }
        });
      });

      const candidates: { name: string; credits: number; grade: string; gpa: number }[] = [];
      latestCourses.forEach((value) => {
        if (value.gpa < 3.0) {
          candidates.push(value);
        }
      });

      return candidates.sort((a, b) => a.gpa - b.gpa);
    } catch { return []; }
  }, [manualVersion]);

  const syncFromManual = useCallback(() => {
    const saved = localStorage.getItem(MANUAL_STORAGE_KEY);
    
    // Clear everything if no saved data exists
    if (!saved) {
      setCurrentGPA(0);
      setCurrentCredits(0);
      setTargetGPA(0);
      setRemainingCredits(0);
      setRetakes([]);
      setManualVersion(v => v + 1);
      return;
    }

    try {
      const { semesters, initialGPA, initialCredits } = JSON.parse(saved);
      
      // Determine if there's actual data to sync
      const hasSemesters = semesters && semesters.length > 0;
      const hasInitialValues = initialGPA > 0 || initialCredits > 0;

      if (!hasSemesters && !hasInitialValues) {
        setCurrentGPA(0);
        setCurrentCredits(0);
        setTargetGPA(0);
        setRemainingCredits(0);
        setRetakes([]);
        setManualVersion(v => v + 1);
        return;
      }

      const calcResult = calculateManualGPA(semesters, initialGPA, initialCredits);
      setCurrentGPA(calcResult.gpa);
      setCurrentCredits(calcResult.totalCredits);
      setExactPoints(calcResult.totalPoints);
      setManualVersion(v => v + 1);

      // Sync retakes and remaining credits
      const manualRetakes: RetakeItem[] = [];
      let manualRemainingCredits = 0;
      
      if (hasSemesters) {
        semesters.forEach((sem: any) => {
          sem.courses.forEach((c: any) => {
            // Course without grade
            if (!c.grade || c.grade === "") {
              if (c.isRetake) {
                const gInfo = findGradeInfo(c.oldGrade || "D");
                manualRetakes.push({
                  id: Math.random().toString(),
                  oldGrade: gInfo?.gpa ?? 1.0,
                  credits: c.credits,
                  name: c.name,
                });
              } else {
                // New course planned but not yet graded
                manualRemainingCredits += c.credits;
              }
            }
          });
        });
      }
      
      // Load saved graduation total credits and target GPA from manual tab if available
      let gradTotalCredits = 135;
      try {
        const savedGradCredits = localStorage.getItem("huflit-manual-grad-total-credits");
        if (savedGradCredits) {
          const parsed = parseInt(savedGradCredits, 10);
          if (!isNaN(parsed) && parsed > 0) gradTotalCredits = parsed;
        }
      } catch { }

      let savedUserTargetGPA = 0;
      try {
        const savedTarget = localStorage.getItem("huflit-manual-grad-target-gpa");
        if (savedTarget) {
          const parsed = parseFloat(savedTarget);
          if (!isNaN(parsed) && parsed > 0) savedUserTargetGPA = parsed;
        }
      } catch { }

      // Always sync to ensure consistency
      const defaultRemaining = manualRemainingCredits > 0
        ? manualRemainingCredits
        : Math.max(0, gradTotalCredits - calcResult.totalCredits);
      setRetakes(manualRetakes);
      setRemainingCredits(defaultRemaining);

      // Auto-suggest target GPA: prioritize user's saved target or next milestone
      if (savedUserTargetGPA > 0) {
        setTargetGPA(savedUserTargetGPA);
      } else {
        const milestones = [2.0, 2.5, 3.2, 3.6];
        const nextTarget = milestones.find(m => m > calcResult.gpa) || 0;
        setTargetGPA(nextTarget);
      }

    } catch {
      // In case of parsing error, clear the state for safety
      setCurrentGPA(0);
      setCurrentCredits(0);
      setExactPoints(undefined);
      setTargetGPA(0);
      setRemainingCredits(0);
      setRetakes([]);
    }
  }, []);

  const addRetake = useCallback(() =>
    setRetakes(prev => [...prev, { id: Math.random().toString(), oldGrade: 1.0, credits: 3, targetGrade: undefined }]), []);

  const removeRetake = useCallback((id: string) =>
    setRetakes(prev => prev.filter(r => r.id !== id)), []);

  const updateRetake = useCallback((id: string, field: string, value: unknown) =>
    setRetakes(prev => prev.map(r => r.id === id ? { ...r, [field]: value ?? undefined } : r)), []);

  const setTotalGraduationCredits = useCallback((total: number) =>
    setRemainingCredits(Math.max(0, total - currentCredits)), [currentCredits]);

  const addRetakesFromSuggestion = useCallback((suggestion: RetakeSuggestion) => {
    const newItems: RetakeItem[] = suggestion.courses.map(c => {
      const gInfo = findGradeInfo(c.grade);
      return { id: Math.random().toString(), oldGrade: gInfo?.gpa ?? 1.0, credits: c.credits, name: c.name };
    });
    setRetakes(prev => [...prev, ...newItems]);
  }, []);

  const toggleRetakeFromManual = useCallback((course: { name: string; credits: number; grade: string }) => {
    const isAlreadyAdded = retakes.some(r => r.name === course.name);
    if (isAlreadyAdded) {
      setRetakes(prev => prev.filter(r => r.name !== course.name));
    } else {
      const gInfo = findGradeInfo(course.grade);
      setRetakes(prev => [...prev, {
        id: Math.random().toString(),
        oldGrade: gInfo?.gpa ?? 1.0,
        credits: course.credits,
        name: course.name,
      }]);
    }
  }, [retakes]);

  const state: RoadmapState = useMemo(() => ({ 
    currentGPA, currentCredits, exactPoints, targetGPA, remainingCredits, retakes 
  }), [currentGPA, currentCredits, exactPoints, targetGPA, remainingCredits, retakes]);

  const actions: RoadmapActions = useMemo(() => ({
    setCurrentGPA: handleSetCurrentGPA,
    setCurrentCredits: handleSetCurrentCredits,
    setTargetGPA,
    setRemainingCredits,
    setTotalGraduationCredits,
    syncFromManual,
    addRetake,
    removeRetake,
    updateRetake,
    addRetakesFromSuggestion,
    toggleRetakeFromManual,
  }), [handleSetCurrentGPA, handleSetCurrentCredits, setTotalGraduationCredits, syncFromManual, addRetake, removeRetake, updateRetake, addRetakesFromSuggestion, toggleRetakeFromManual]);

  const computed: RoadmapComputed = useMemo(() => ({
    result,
    maxPossibleGPA,
    combinations,
    scenarioText,
    retakeSuggestions,
    status,
    hasManualData,
    missingScenarios,
    manualImprovableCourses,
    totalPointsGap,
  }), [result, maxPossibleGPA, combinations, scenarioText, retakeSuggestions, status, hasManualData, missingScenarios, manualImprovableCourses, totalPointsGap]);

  return { state, actions, computed };
}
