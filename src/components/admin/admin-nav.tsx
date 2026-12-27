"use client";

import { SectionNav } from "@/components/section-nav";
import { adminLinks } from "@/lib/nav";

export function AdminNav() {
  return <SectionNav label="Admin" links={adminLinks} />;
}
