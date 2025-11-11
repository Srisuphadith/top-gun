import { library } from "@fortawesome/fontawesome-svg-core";
import * as solid from "@fortawesome/free-solid-svg-icons";

const solidIcons = Object.keys(solid)
  .filter((k) => k !== "fas" && k !== "prefix")
  .map((k) => (solid as any)[k]);

library.add(...solidIcons);

export const byPrefixAndName = {
  fas: Object.fromEntries(
    solidIcons.map((icon: any) => [icon.iconName, icon])
  )
};
