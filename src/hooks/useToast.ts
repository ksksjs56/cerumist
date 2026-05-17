import { useSetAtom } from "jotai";
import { toastAtom } from "../store/atoms";

export function useToast() {
  const set = useSetAtom(toastAtom);
  return {
    ok: (msg: string) => set({ msg, type: "ok" }),
    err: (msg: string) => set({ msg, type: "err" }),
    info: (msg: string) => set({ msg, type: "info" }),
  };
}
