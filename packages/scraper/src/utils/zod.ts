import { z } from "zod";

/**
 * A very basic helper to treat a raw object as a zod schema for generateObject.
 * In a full implementation, this would dynamically build a Zod object from JSON Schema.
 */
export function jsonSchemaToZod(schema: any): z.ZodSchema {
  return z.object(schema as any);
}
