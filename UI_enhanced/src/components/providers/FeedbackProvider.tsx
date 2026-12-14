"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const FeedbackDialog = dynamic(
  () =>
    import("@/components/features/community/FeedbackDialog").then(
      (mod) => mod.FeedbackDialog
    ),
  { ssr: false }
);

interface FeedbackContextValue {
  isFeedbackOpen: boolean;
  openFeedback: () => void;
  closeFeedback: () => void;
}

const FeedbackContext = createContext<FeedbackContextValue | undefined>(
  undefined
);

export function FeedbackProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const openFeedback = useCallback(() => {
    setHasOpened(true);
    setIsFeedbackOpen(true);
  }, []);

  const closeFeedback = useCallback(() => {
    setIsFeedbackOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      isFeedbackOpen,
      openFeedback,
      closeFeedback,
    }),
    [isFeedbackOpen, openFeedback, closeFeedback]
  );

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {hasOpened && (
        <FeedbackDialog isOpen={isFeedbackOpen} onClose={closeFeedback} />
      )}
    </FeedbackContext.Provider>
  );
}

export function useFeedbackDialog(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error(
      "useFeedbackDialog must be used within a FeedbackProvider"
    );
  }
  return ctx;
}
