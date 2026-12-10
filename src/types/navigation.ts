import type { StaticImageData } from "next/image";
import type { IconType } from "react-icons";

export type Icon = StaticImageData | IconType | React.ReactNode

export type MenuItem = {
      id: number;
      label?: string;
      icon?: Icon
      link: string;
}

export type MenuItems = MenuItem[];

/** A page in a panel menu, also used for dashboard shortcut tiles. */
export type PanelLink = {
      id: string;
      link: string;
      label: string;
      /** One line about the page, used in search and on dashboard shortcuts. */
      hint: string;
      icon: IconType;
      /** Marked only on this path, not on the pages under it. */
      exact?: boolean;
};

/** Related pages under one heading in the student menu. */
export type PanelGroup = {
      id: string;
      label: string;
      links: PanelLink[];
};

export type PanelNavEntry = PanelLink | PanelGroup;
