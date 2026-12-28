import { LogoMark } from "@/components/logo";
import { PageContainer } from "@/components/page-container";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PageContainer className="py-6 md:py-6">
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-sm">
          <LogoMark className="mx-auto mb-6 size-12" />
          {children}
        </div>
      </div>
    </PageContainer>
  );
}
