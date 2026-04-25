import { NextRequest, NextResponse } from "next/server";
import { groq } from "@ai-sdk/groq";
import { generateText } from "ai";
import { MAX_FILE_SIZE_BYTES, SUPPORTED_EXTENSIONS } from "@/lib/schema";

export const runtime = "nodejs";
export const maxDuration = 60;

async function extractText(file: File): Promise<string> {
  const ext = "." + file.name.split(".").pop()?.toLowerCase();

  if (ext === ".pdf") {
    // Use unpdf — a modern PDF text extractor with no browser API dependencies
    const { extractText: pdfExtractText } = await import("unpdf");
    const arrayBuffer = await file.arrayBuffer();
    const uint8 = new Uint8Array(arrayBuffer);
    const { text } = await pdfExtractText(uint8, { mergePages: true });
    return text;
  }

  // .txt, .doc, .docx — read as plain text
  return await file.text();
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file provided." },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, error: "File exceeds 10MB limit." },
        { status: 400 }
      );
    }

    // Validate extension
    const ext = "." + file.name.split(".").pop()?.toLowerCase();
    if (!SUPPORTED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported file type. Supported: ${SUPPORTED_EXTENSIONS.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Extract raw text from the document
    let extractedText = "";
    try {
      extractedText = await extractText(file);
    } catch (e) {
      console.error("[upload] Text extraction error:", e);
      return NextResponse.json(
        { success: false, error: "Failed to read document content. Please ensure it is a valid file." },
        { status: 422 }
      );
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "The document appears to be empty or unreadable.",
        },
        { status: 422 }
      );
    }

    // Truncate to ~8000 chars to stay within token limits
    const truncated = extractedText.slice(0, 8000);

    // Send to Groq API for legal analysis
    const { text: analysis } = await generateText({
      model: groq("llama-3.1-8b-instant"),
      system: `You are Legal Sevaa, an expert Indian legal document analyst.
Analyze the uploaded document and provide:
1. **Document Type** — What kind of legal document is this?
2. **Key Parties** — Who are the parties involved?
3. **Core Legal Issues** — What are the main legal points, clauses, or concerns?
4. **Relevant Indian Laws** — Which Indian acts, sections, or statutes apply?
5. **Risk Assessment** — Highlight any red flags, ambiguities, or potentially harmful clauses.
6. **Recommended Action** — What should the user do next?

Be thorough, cite specific sections where possible, and write in clear English.

End with:
"⚠️ This is not legal advice. Consult a licensed advocate for professional counsel."`,
      messages: [
        {
          role: "user",
          content: `Please analyze this legal document:\n\n${truncated}`,
        },
      ],
    });

    return NextResponse.json({
      success: true,
      filename: file.name,
      analysis,
      extractedText: truncated.slice(0, 500) + (truncated.length > 500 ? "..." : ""),
    });
  } catch (error) {
    console.error("[upload] Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
