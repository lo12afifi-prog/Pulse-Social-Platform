"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { moderateContent, suggestCaptions } from "@/lib/ai";
import { createNotification } from "@/lib/notifications";
import { prisma } from "@/lib/db";

export type SocialState = {
  error?: string;
  success?: string;
  suggestions?: string[];
  source?: "offline" | "openai";
};

async function requireSession() {
  const user = await getSessionUser();
  if (!user) {
    return null;
  }
  return user;
}

export async function createPostAction(
  _prev: SocialState,
  formData: FormData,
): Promise<SocialState> {
  const user = await requireSession();
  if (!user) return { error: "Sign in to post." };

  const content = String(formData.get("content") ?? "");
  const moderation = moderateContent(content);
  if (!moderation.ok) {
    return { error: moderation.reason };
  }

  await prisma.post.create({
    data: {
      content: content.trim(),
      authorId: user.id,
    },
  });

  revalidatePath("/feed");
  revalidatePath(`/u/${user.username}`);
  return { success: "Posted." };
}

export async function toggleLikeAction(postId: string): Promise<SocialState> {
  const user = await requireSession();
  if (!user) return { error: "Sign in to like posts." };

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) return { error: "Post not found." };

  const existing = await prisma.like.findUnique({
    where: {
      userId_postId: { userId: user.id, postId },
    },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({
      data: { userId: user.id, postId },
    });
    await createNotification({
      type: "like",
      message: "liked your post",
      recipientId: post.authorId,
      actorId: user.id,
      postId,
    });
  }

  revalidatePath("/feed");
  revalidatePath("/notifications");
  return { success: "ok" };
}

export async function addCommentAction(
  _prev: SocialState,
  formData: FormData,
): Promise<SocialState> {
  const user = await requireSession();
  if (!user) return { error: "Sign in to comment." };

  const postId = String(formData.get("postId") ?? "");
  const content = String(formData.get("content") ?? "").trim();

  if (!postId) return { error: "Missing post." };
  if (content.length < 1 || content.length > 280) {
    return { error: "Comments must be 1–280 characters." };
  }

  const post = await prisma.post.findUnique({ where: { id: postId } });
  if (!post) return { error: "Post not found." };

  await prisma.comment.create({
    data: {
      content,
      postId,
      userId: user.id,
    },
  });

  await createNotification({
    type: "comment",
    message: "commented on your post",
    recipientId: post.authorId,
    actorId: user.id,
    postId,
  });

  revalidatePath("/feed");
  revalidatePath("/notifications");
  return { success: "Commented." };
}

export async function toggleFollowAction(
  username: string,
): Promise<SocialState> {
  const user = await requireSession();
  if (!user) return { error: "Sign in to follow people." };

  const target = await prisma.user.findUnique({ where: { username } });
  if (!target) return { error: "User not found." };
  if (target.id === user.id) return { error: "You cannot follow yourself." };

  const existing = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: user.id,
        followingId: target.id,
      },
    },
  });

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } });
  } else {
    await prisma.follow.create({
      data: {
        followerId: user.id,
        followingId: target.id,
      },
    });
    await createNotification({
      type: "follow",
      message: "started following you",
      recipientId: target.id,
      actorId: user.id,
    });
  }

  revalidatePath(`/u/${username}`);
  revalidatePath("/notifications");
  revalidatePath("/feed");
  return { success: "ok" };
}

export async function updateProfileAction(
  _prev: SocialState,
  formData: FormData,
): Promise<SocialState> {
  const user = await requireSession();
  if (!user) return { error: "Sign in to edit your profile." };

  const schema = z.object({
    name: z.string().min(2).max(60),
    bio: z.string().max(160),
  });

  const parsed = schema.safeParse({
    name: formData.get("name"),
    bio: formData.get("bio") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid profile." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      bio: parsed.data.bio,
    },
  });

  revalidatePath(`/u/${user.username}`);
  revalidatePath("/settings");
  return { success: "Profile updated." };
}

export async function markNotificationsReadAction() {
  const user = await requireSession();
  if (!user) return;

  await prisma.notification.updateMany({
    where: { recipientId: user.id, read: false },
    data: { read: true },
  });

  revalidatePath("/notifications");
}

export async function captionHelperAction(
  _prev: SocialState,
  formData: FormData,
): Promise<SocialState> {
  const user = await requireSession();
  if (!user) return { error: "Sign in to use caption helper." };

  const prompt = String(formData.get("prompt") ?? "");
  const result = await suggestCaptions(prompt);
  return {
    success: "Suggestions ready.",
    suggestions: result.suggestions,
    source: result.source,
  };
}
