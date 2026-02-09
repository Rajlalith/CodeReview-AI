import { z } from 'zod';

// User schemas
export const UserCreateSchema = z.object({
  email: z.string().email(),
  githubId: z.string(),
  githubLogin: z.string(),
  name: z.string().optional(),
  avatar: z.string().optional(),
});

// Repository schemas
export const RepositoryCreateSchema = z.object({
  name: z.string(),
  owner: z.string(),
  fullName: z.string(),
  githubRepoId: z.number(),
  isPrivate: z.boolean().default(false),
});

// Code review schemas
export const CodeReviewCreateSchema = z.object({
  repositoryId: z.string(),
  pullRequestNumber: z.number(),
  pullRequestTitle: z.string().optional(),
  pullRequestUrl: z.string().url().optional(),
});

// Subscription schemas
export const SubscriptionUpdateSchema = z.object({
  tier: z.enum(['FREE', 'PRO', 'TEAM', 'ENTERPRISE']).optional(),
  stripeCustomerId: z.string().optional(),
  stripeSubscriptionId: z.string().optional(),
});

export type UserCreate = z.infer<typeof UserCreateSchema>;
export type RepositoryCreate = z.infer<typeof RepositoryCreateSchema>;
export type CodeReviewCreate = z.infer<typeof CodeReviewCreateSchema>;
export type SubscriptionUpdate = z.infer<typeof SubscriptionUpdateSchema>;
