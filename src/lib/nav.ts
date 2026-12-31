import {
  Flag,
  LayoutDashboard,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";

export const links = [
  {
    name: "Events",
    href: "/events",
  },
];

export type SectionLink = {
  name: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
};

export const adminLinks: SectionLink[] = [
  {
    name: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    name: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    name: "Events",
    href: "/admin/events",
    icon: Flag,
  },
];

export function getEventLinks(eventId: string): SectionLink[] {
  return [
    {
      name: "Overview",
      href: `/organise/${eventId}`,
      icon: LayoutDashboard,
      exact: true,
    },
    {
      name: "Settings",
      href: `/organise/${eventId}/settings`,
      icon: Settings,
    },
  ];
}
