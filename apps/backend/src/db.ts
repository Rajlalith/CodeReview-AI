import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function createUser(data: {
  email: string;
  githubId: string;
  githubLogin: string;
  name?: string;
  avatar?: string;
}) {
  return prisma.user.create({
    data,
  });
}

export async function getUserByGithubId(githubId: string) {
  return prisma.user.findUnique({
    where: { githubId },
  });
}

export async function getUser(id: string) {
  return prisma.user.findUnique({
    where: { id },
    include: {
      subscription: true,
      repositories: true,
    },
  });
}

export async function createRepository(data: {
  userId: string;
  name: string;
  owner: string;
  fullName: string;
  githubRepoId: number;
  isPrivate?: boolean;
}) {
  return prisma.repository.create({
    data,
  });
}

export async function getUserRepositories(userId: string) {
  return prisma.repository.findMany({
    where: { userId },
  });
}

export async function createCodeReview(data: {
  repositoryId: string;
  userId: string;
  pullRequestNumber: number;
  pullRequestTitle?: string;
  pullRequestUrl?: string;
}) {
  return prisma.codeReview.create({
    data,
  });
}

export async function getCodeReview(id: string) {
  return prisma.codeReview.findUnique({
    where: { id },
    include: {
      issues: true,
      securityIssues: true,
    },
  });
}
