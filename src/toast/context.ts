import { createContext } from "react";

export type ToastTone = "info" | "error";

export const ToastContext = createContext<(message: string, tone?: ToastTone) => void>(() => {});
