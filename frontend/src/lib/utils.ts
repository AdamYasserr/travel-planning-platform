import { createCn } from "cn/config";

/**
 * Class-name merge (shadcn `cn`) taught the Contour token names, so e.g. `text-body` (a size) and
 * `text-on-action` (a colour) both survive, and `rounded-pill` correctly overrides `rounded-control`.
 * Add a token here whenever you add one to globals.css.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: ["caption", "body", "lead", "title", "headline", "display"],
      radius: ["field", "control", "card", "panel", "pill"],
      spacing: ["touch"],
      container: ["content", "prose"],
    },
  },
});
