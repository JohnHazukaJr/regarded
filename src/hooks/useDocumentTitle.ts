import { useEffect } from "react";

const APP = "Regarded";

// Sets the tab title for a page and puts it back when the page goes away.
export function useDocumentTitle(title: string | null) {
  useEffect(() => {
    const previous = document.title;
    document.title = title ? `${title} | ${APP}` : APP;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
