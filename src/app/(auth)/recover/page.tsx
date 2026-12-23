import { RecoverGuestForm } from "@/components/auth/recover-guest-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recover a guest account",
};

export default function RecoverGuestPage() {
  return <RecoverGuestForm />;
}
