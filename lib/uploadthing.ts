import { generateReactHelpers } from "@uploadthing/react";

import type { OurFileRouter } from "@/app/api/uploadthing/core";

// The admin draws its own photo picker (design/SPEC.md §5, Add / edit work),
// so it only needs the upload hook, not UploadThing's styled components.
export const { useUploadThing } = generateReactHelpers<OurFileRouter>();
