/** Fits Vercel's default 4.5 MB function body limit without a paid/beta opt-in. */
export const PROFILE_IMAGE_MAX_BYTES = 4 * 1024 * 1024;
export const PROFILE_MULTIPART_MAX_BYTES = PROFILE_IMAGE_MAX_BYTES + 64 * 1024;
export const PROFILE_IMAGE_SIZE_LABEL = "4 MiB";
