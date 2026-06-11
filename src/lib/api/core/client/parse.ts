import { apiErrorFromResponse } from "@/lib/api/core/errors";

export async function parse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw await apiErrorFromResponse(response);
  }
  return response.json() as Promise<T>;
}
