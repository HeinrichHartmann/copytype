import { useEffect } from "react";

/**
 * A screen that stands on the desk calls this: the page background becomes
 * the desk and text outside the cards takes the ink of the desk. The desk
 * itself is defined in desk.less.
 */
export function useDesk() {
  useEffect(() => {
    document.body.dataset.deskActive = "";
    return () => {
      delete document.body.dataset.deskActive;
    };
  }, []);
}
