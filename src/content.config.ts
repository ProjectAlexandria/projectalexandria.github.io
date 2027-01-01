import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { z } from 'astro/zod';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        path: z.object({ step: z.number(), of: z.number(), label: z.string() }).optional(),
        card: z
          .object({
            role: z.string(),
            image: z.string(),
            repo: z.string(),
            ports: z.string(),
            io: z.string(),
          })
          .optional(),
      }),
    }),
  }),
};
