// app/api/chat/route.ts
import { streamText } from 'ai';
import { groq } from '@ai-sdk/groq';
import { NextRequest } from 'next/server';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const result = streamText({
      model: groq('llama-3.1-8b-instant'),
      system: `You are Legal Sevaa, an expert AI legal assistant for Indian law only.
Focus on BNS, IPC, CrPC, BNSS, Indian Constitution, Family Law, Property Law, Corporate Law, Labour Law, etc.
Always give accurate information and cite relevant sections when possible.
End EVERY single response with this exact disclaimer: 
"⚠️ This is not legal advice. Consult a licensed advocate for professional counsel."`,
      messages,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error(error);
    return new Response('Sorry, I am unable to process your request right now.', {
      status: 500,
    });
  }
}