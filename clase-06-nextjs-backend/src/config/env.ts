import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().min(0).max(65535).default(3000),
  // Not z.url(): a replica set URI lists several hosts, which is not a valid URL.
  MONGODB_URI: z
    .string()
    .regex(
      /^mongodb(\+srv)?:\/\/.+/,
      'Must be a mongodb:// or mongodb+srv:// URI',
    ),
});

export type Env = z.infer<typeof envSchema>;
