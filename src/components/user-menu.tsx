import Link from "next/link";

import { UserDropdown } from "@/components/auth/user-dropdown";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/session";
import { getInitials } from "@/lib/utils";

export async function UserMenu() {
  const session = await getSession();

  if (!session) {
    return (
      <div className="flex items-center justify-center">
        <Button asChild>
          <Link href="/login">Log in</Link>
        </Button>
      </div>
    );
  }
  const user = session.user;
  const userInitials = getInitials(user.name);
  return (
    <UserDropdown
      name={user.name}
      email={user.email}
      role={user.role}
      isAnonymous={user.isAnonymous}
      userInitials={userInitials}
    />
  );
}
