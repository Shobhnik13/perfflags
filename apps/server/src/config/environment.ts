import {z} from 'zod';

const environmentSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  WEB_ORIGIN: z.url().default('http://localhost:3000'),
  SHOP_PRODUCT_URL: z.url().default('http://localhost:3000/shop/product'),
  FLAGSMITH_ENVIRONMENT_KEY: z.string().min(1),
  FLAGSMITH_PROJECT_ID: z.coerce.number().int().positive(),
  FLAGSMITH_PROJECT_DIRECTORY: z.string().min(1),
  FLAGSMITH_DASHBOARD_URL: z.url().default('https://app.flagsmith.com'),
  ANTHROPIC_API_KEY: z.string().min(1),
  ANTHROPIC_MODEL: z.string().min(1).default('claude-opus-5-5'),
  VISITOR_MIN_PATIENCE_MS: z.coerce.number().int().positive().default(2000),
  VISITOR_MAX_PATIENCE_MS: z.coerce.number().int().positive().default(20000),
  TRAFFIC_CONCURRENCY: z.coerce.number().int().min(1).max(12).default(5),
});

export type Environment = z.infer<typeof environmentSchema>;

export const environment: Environment = environmentSchema.parse(process.env);
