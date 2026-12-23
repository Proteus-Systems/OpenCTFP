import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Admin",
};

export default function AdminPage() {
  return <PageHeader title="Admin" className="mb-8" />;
}
