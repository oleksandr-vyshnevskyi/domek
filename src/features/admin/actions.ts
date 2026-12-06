"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { ListingStatus } from "@/generated/prisma/client";

const inputSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(ListingStatus),
});

export async function setListingStatus(id: number, status: ListingStatus) {
  await requireAdmin();
  const input = inputSchema.safeParse({ id, status });
  if (!input.success) return;

  await prisma.listing.updateMany({ where: { id: input.data.id }, data: { status: input.data.status } });
  revalidatePath("/admin");
  revalidatePath("/search");
  revalidatePath(`/listings/${input.data.id}`);
}
