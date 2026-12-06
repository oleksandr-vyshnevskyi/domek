import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getSession } from "@/lib/session";
import { DEMO_READ_ONLY_MESSAGE, isDemoUser } from "@/lib/demo";
import { IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/images";

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const session = await getSession();
        if (!session?.user.isHost) throw new Error("Brak uprawnień do dodawania zdjęć.");
        if (isDemoUser(session.user)) throw new Error(DEMO_READ_ONLY_MESSAGE);
        if (!pathname.startsWith("listings/")) throw new Error("Nieprawidłowa ścieżka pliku.");

        return {
          allowedContentTypes: IMAGE_TYPES,
          maximumSizeInBytes: MAX_IMAGE_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nie udało się przesłać zdjęcia.";
    return Response.json({ error: message }, { status: 400 });
  }
}
