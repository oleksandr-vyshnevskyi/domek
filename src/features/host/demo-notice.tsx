import { Info } from "lucide-react";
import { getSession } from "@/lib/session";
import { DEMO_READ_ONLY_MESSAGE, isDemoUser } from "@/lib/demo";

export async function DemoNotice() {
  const session = await getSession();
  if (!session || !isDemoUser(session.user)) return null;

  return (
    <p className="flex items-start gap-2.5 rounded-xl bg-secondary px-4 py-3 text-[15px] text-secondary-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {DEMO_READ_ONLY_MESSAGE}
    </p>
  );
}
