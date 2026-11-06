import * as Path from "node:path"
import stylex from "@stylexjs/unplugin/vite"
import type { UserConfig } from "vite"

const here = import.meta.dirname
const sthUi = Path.resolve(here, "../../../sth-ui/packages")
const codeRoot = Path.resolve(here, "../../..")

export const sthUiVite: UserConfig = {
  plugins: [
    stylex({
      devMode: "full",
      enableMediaQueryOrder: false,
      unstable_moduleResolution: { type: "commonJS", rootDir: codeRoot }
    })
  ],
  resolve: {
    alias: [
      { find: /^@sth-ui\/core\/(.*)$/, replacement: `${sthUi}/core/src/$1` },
      { find: /^@sth-ui\/icons\/(.*)$/, replacement: `${sthUi}/icons/src/$1` }
    ],
    dedupe: ["effect", "foldkit", "@foldkit/ui", "@stylexjs/stylex"]
  },
  server: { fs: { allow: [codeRoot] } }
}
