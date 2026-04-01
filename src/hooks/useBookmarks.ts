import { useState, useCallback, useEffect } from "react";
import { bookmarkService, BookmarkQuestion } from "@/services/bookmarkService";
import { useAuth } from "@/contexts";

export const useBookmarks = (questionId?: string) => {
  const { user } = useAuth();
  const userId = user?.id || "default";
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkCount, setBookmarkCount] = useState(0);

  useEffect(() => {
    if (questionId) {
      setIsBookmarked(bookmarkService.isBookmarked(questionId, userId));
    }
    setBookmarkCount(bookmarkService.getCount(userId));
  }, [questionId, userId]);

  const toggleBookmark = useCallback((question: BookmarkQuestion) => {
    const nextState = bookmarkService.toggle(question, userId);
    setIsBookmarked(nextState);
    setBookmarkCount(bookmarkService.getCount(userId));
    return nextState;
  }, [userId]);

  const removeBookmark = useCallback((qId: string) => {
    bookmarkService.remove(qId, userId);
    setBookmarkCount(bookmarkService.getCount(userId));
    if (qId === questionId) setIsBookmarked(false);
  }, [userId, questionId]);

  return {
    isBookmarked,
    bookmarkCount,
    toggleBookmark,
    removeBookmark,
    allBookmarks: bookmarkService.getAll(userId)
  };
};
