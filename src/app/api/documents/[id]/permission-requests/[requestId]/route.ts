import { requireLibraryUser } from "@/lib/documents";
import { errorResponse, json } from "@/lib/http";
import {
  dismissDocumentPermissionRequest,
  grantDocumentPermissionRequest,
} from "@/lib/permission-request";

type Context = { params: Promise<{ id: string; requestId: string }> };

export async function POST(_request: Request, context: Context) {
  try {
    const user = await requireLibraryUser();
    const { id, requestId } = await context.params;
    return json(await grantDocumentPermissionRequest(user.id, id, requestId));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  try {
    const user = await requireLibraryUser();
    const { id, requestId } = await context.params;
    return json(await dismissDocumentPermissionRequest(user.id, id, requestId));
  } catch (error) {
    return errorResponse(error);
  }
}
