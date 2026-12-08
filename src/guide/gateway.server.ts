/**
 * Lovable AI Gateway adapter (server only). Streams a strict-JSON Responses call and returns
 * the parsed object. Only public museum text and survey answers are sent.
 */
import { streamResponse } from "@lovable.dev/ai-gateway";

import { SYSTEM_PROMPT } from "./prompt";

export function gatewayConfigured(): boolean {
  return Boolean(process.env["LOVABLE_API_KEY"]);
}

export async function gatewayJson(prompt: string, name: string, schema: object): Promise<unknown> {
  const stream = await streamResponse({
    model: "openai/gpt-6.1-sol",
    instructions: SYSTEM_PROMPT,
    input: [{ role: "user", content: prompt }],
    text: {
      format: {
        type: "json_schema",
        name,
        schema: schema as Record<string, unknown>,
        strict: true,
      },
    },
  });
  let text = "";
  for await (const ev of stream) {
    if (ev.type === "response.output_text.delta") text += ev.delta;
    else if (ev.type === "response.output_text.done") text = ev.text;
  }
  return JSON.parse(text) as unknown;
}
