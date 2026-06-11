import { ApiError } from "../api-error";

interface ApiErrorBody {
  message?: string;
}

export async function apiErrorFromResponse(response: Response): Promise<ApiError> {
  let payload: unknown;
  let message = `Request failed with status ${response.status}`;

  try {
    payload = await response.clone().json();
    const body = payload as ApiErrorBody;
    if (body && typeof body.message === "string" && body.message.length > 0) {
      message = body.message;
    }
  } catch {
    payload = undefined;
  }

  return new ApiError(response.status, message, payload);
}
