// Temporary ambient declaration for `remark-gfm` until the dependency is
// installed (`bun install` / `npm install`). The installed package ships its
// own types; this shim only lets the code type-check before that install runs
// and mirrors the package's real shape (a unified remark plugin).
import type { Pluggable } from "unified";

declare module "remark-gfm" {
  const remarkGfm: Pluggable;
  export default remarkGfm;
}
