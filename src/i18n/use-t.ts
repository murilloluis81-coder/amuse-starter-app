import { useCallback } from "react";

import type { Localized } from "@/domain/types";
import { useDemo } from "@/state/demo-store";
import { strings, type StringKey } from "./strings";

export function useT() {
  const { state } = useDemo();
  const lang = state.lang;
  const t = useCallback(
    (key: StringKey, vars?: Record<string, string | number>) => {
      let text: string = strings[lang][key] ?? strings.en[key];
      if (vars)
        for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v));
      return text;
    },
    [lang],
  );
  const loc = useCallback((value: Localized) => value[lang], [lang]);
  return { t, loc, lang };
}
