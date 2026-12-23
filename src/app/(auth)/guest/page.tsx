import type { Metadata } from "next";

import { GuestForm } from "@/components/auth/guest-form";

export const metadata: Metadata = {
  title: "Join as guest",
};

export default function GuestSignupPage() {
  return <GuestForm />;
}
