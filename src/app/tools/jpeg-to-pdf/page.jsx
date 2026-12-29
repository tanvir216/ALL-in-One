import { redirect } from "next/navigation";

// JPEG and JPG are the same format — this duplicate tool was removed in vr1.
// Old links land on the one JPG / JPEG to PDF tool.
export default function JpegToPdfPage() {
  redirect("/tools/jpg-to-pdf");
}
