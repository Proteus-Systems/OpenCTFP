import { GuestForm } from "@/components/auth/guest-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join as guest",
};

export default function GuestSignupPage() {
  return <GuestForm />;
}
