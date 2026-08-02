import { prisma } from "@/lib/db";

export async function getFeedPosts(viewerId?: string | null) {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          name: true,
          avatarHue: true,
        },
      },
      likes: viewerId
        ? { where: { userId: viewerId }, select: { id: true } }
        : false,
      _count: {
        select: { likes: true, comments: true },
      },
      comments: {
        orderBy: { createdAt: "asc" },
        take: 3,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              name: true,
              avatarHue: true,
            },
          },
        },
      },
    },
  });

  return posts.map((post) => ({
    id: post.id,
    content: post.content,
    createdAt: post.createdAt.toISOString(),
    author: post.author,
    likeCount: post._count.likes,
    commentCount: post._count.comments,
    likedByMe: Array.isArray(post.likes) ? post.likes.length > 0 : false,
    comments: post.comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      createdAt: comment.createdAt.toISOString(),
      user: comment.user,
    })),
  }));
}

export type FeedPost = Awaited<ReturnType<typeof getFeedPosts>>[number];

export async function getProfileByUsername(
  username: string,
  viewerId?: string | null,
) {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      name: true,
      bio: true,
      avatarHue: true,
      createdAt: true,
      _count: {
        select: {
          posts: true,
          followers: true,
          following: true,
        },
      },
    },
  });

  if (!user) return null;

  const [posts, isFollowing] = await Promise.all([
    prisma.post.findMany({
      where: { authorId: user.id },
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            name: true,
            avatarHue: true,
          },
        },
        likes: viewerId
          ? { where: { userId: viewerId }, select: { id: true } }
          : false,
        _count: { select: { likes: true, comments: true } },
        comments: {
          orderBy: { createdAt: "asc" },
          take: 3,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                name: true,
                avatarHue: true,
              },
            },
          },
        },
      },
    }),
    viewerId && viewerId !== user.id
      ? prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: viewerId,
              followingId: user.id,
            },
          },
        })
      : Promise.resolve(null),
  ]);

  return {
    ...user,
    createdAt: user.createdAt.toISOString(),
    isFollowing: Boolean(isFollowing),
    isSelf: viewerId === user.id,
    posts: posts.map((post) => ({
      id: post.id,
      content: post.content,
      createdAt: post.createdAt.toISOString(),
      author: post.author,
      likeCount: post._count.likes,
      commentCount: post._count.comments,
      likedByMe: Array.isArray(post.likes) ? post.likes.length > 0 : false,
      comments: post.comments.map((comment) => ({
        id: comment.id,
        content: comment.content,
        createdAt: comment.createdAt.toISOString(),
        user: comment.user,
      })),
    })),
  };
}
