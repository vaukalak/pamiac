import { requireLibraryUser } from "@/lib/documents";
import { errorResponse, json } from "@/lib/http";
import { listDocumentPermissionRequests } from "@/lib/permission-request";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  try {
    const user = await requireLibraryUser();
    const { id } = await context.params;
    return json(await listDocumentPermissionRequests(user.id, id));
  } catch (error) {
    return errorResponse(error);
  }
}
