import { z } from "zod";

// Supported MIME types for document upload
export const SUPPORTED_MIME_TYPES = [
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const SUPPORTED_EXTENSIONS = [".pdf", ".txt", ".doc", ".docx"];

export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

// Schema for upload API response
export const UploadResponseSchema = z.object({
  success: z.boolean(),
  filename: z.string(),
  analysis: z.string(),
  extractedText: z.string().optional(),
  error: z.string().optional(),
});

export type UploadResponse = z.infer<typeof UploadResponseSchema>;

// Schema for a single document stored in state
export const DocumentSchema = z.object({
  id: z.string(),
  filename: z.string(),
  size: z.number(),
  uploadedAt: z.string(),
  analysis: z.string(),
  status: z.enum(["uploading", "analyzing", "ready", "error"]),
  error: z.string().optional(),
});

export type Document = z.infer<typeof DocumentSchema>;

// Validate a File object on the client side
export function validateFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File too large. Maximum size is ${MAX_FILE_SIZE_MB}MB.`,
    };
  }

  const ext = "." + file.name.split(".").pop()?.toLowerCase();
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Unsupported file type. Please upload: ${SUPPORTED_EXTENSIONS.join(", ")}`,
    };
  }

  return { valid: true };
}
