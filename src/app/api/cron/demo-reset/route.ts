import { revalidatePath } from "next/cache";
import { resetDemoData } from "@/lib/demo";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await resetDemoData();
  revalidatePath("/", "layout");
  return Response.json(result);
}
