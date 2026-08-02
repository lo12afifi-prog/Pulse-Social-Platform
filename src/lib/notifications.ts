import { prisma } from "@/lib/db";

export async function createNotification(input: {
  type: "like" | "comment" | "follow";
  message: string;
  recipientId: string;
  actorId: string;
  postId?: string;
}) {
  if (input.recipientId === input.actorId) return null;

  return prisma.notification.create({
    data: {
      type: input.type,
      message: input.message,
      recipientId: input.recipientId,
      actorId: input.actorId,
      postId: input.postId,
    },
  });
}

export async function getNotificationsForUser(userId: string) {
  const items = await prisma.notification.findMany({
    where: { recipientId: userId },
    orderBy: { createdAt: "desc" },
    take: 40,
    include: {
      actor: {
        select: {
          id: true,
          username: true,
          name: true,
          avatarHue: true,
        },
      },
      post: {
        select: {
          id: true,
          content: true,
        },
      },
    },
  });

  return items.map((item) => ({
    id: item.id,
    type: item.type,
    message: item.message,
    read: item.read,
    createdAt: item.createdAt.toISOString(),
    actor: item.actor,
    post: item.post
      ? { id: item.post.id, content: item.post.content }
      : null,
  }));
}
