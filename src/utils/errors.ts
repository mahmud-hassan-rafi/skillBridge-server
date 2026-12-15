export const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export const isMongoDuplicateKeyError = (
  error: unknown,
): error is { code: number; keyValue: Record<string, unknown> } =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === 11000 &&
  "keyValue" in error &&
  typeof error.keyValue === "object" &&
  error.keyValue !== null;
