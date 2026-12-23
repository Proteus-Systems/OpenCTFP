import Link from "next/link";

import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <PageContainer>
      <PageHeader title="Home" className="mb-8" />
      <Button asChild>
        <Link href="/events">Events</Link>
      </Button>
    </PageContainer>
  );
}
