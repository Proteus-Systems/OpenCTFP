import type { Metadata } from "next";

import { RecoverGuestForm } from "@/components/auth/recover-guest-form";

export const metadata: Metadata = {
  title: "Recover a guest account",
};

export default function RecoverGuestPage() {
  return <RecoverGuestForm />;
}
