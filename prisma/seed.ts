import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.notification.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.like.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.post.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  const alex = await prisma.user.create({
    data: {
      email: "alex@pulse.app",
      username: "alex",
      name: "Alex Rivera",
      bio: "Building in public. Coffee, climbing, and clean timelines.",
      avatarHue: 168,
      passwordHash,
    },
  });

  const jordan = await prisma.user.create({
    data: {
      email: "jordan@pulse.app",
      username: "jordan",
      name: "Jordan Lee",
      bio: "Product designer who ships. Opinions are my own (and occasionally correct).",
      avatarHue: 28,
      passwordHash,
    },
  });

  const sam = await prisma.user.create({
    data: {
      email: "sam@pulse.app",
      username: "sam",
      name: "Sam Okonkwo",
      bio: "Full-stack tinkerer. Currently obsessed with calm UX and fast feedback loops.",
      avatarHue: 210,
      passwordHash,
    },
  });

  const riley = await prisma.user.create({
    data: {
      email: "riley@pulse.app",
      username: "riley",
      name: "Riley Chen",
      bio: "Writer · photographer · weekend baker. Sharing the in-between moments.",
      avatarHue: 330,
      passwordHash,
    },
  });

  const posts = await Promise.all([
    prisma.post.create({
      data: {
        authorId: alex.id,
        content:
          "Shipped a local-first social demo today. Feels good when the happy path works without a dozen SaaS accounts.",
      },
    }),
    prisma.post.create({
      data: {
        authorId: jordan.id,
        content:
          "Hot take: the best feed is the one that respects your attention. Fewer badges, clearer hierarchy, more breathing room.",
      },
    }),
    prisma.post.create({
      data: {
        authorId: sam.id,
        content:
          "SQLite + Prisma for portfolio demos is underrated. Clone, seed, run. Recruiters shouldn't need Docker to say hello.",
      },
    }),
    prisma.post.create({
      data: {
        authorId: riley.id,
        content:
          "Morning light through the kitchen window. Caption helper suggested three options — I kept the quiet one.",
      },
    }),
    prisma.post.create({
      data: {
        authorId: alex.id,
        content:
          "Follow people who teach you something. Unfollow the noise. Your feed is a garden, not a landfill.",
      },
    }),
    prisma.post.create({
      data: {
        authorId: jordan.id,
        content:
          "Design note: if the primary CTA doesn't do anything, it's not a CTA — it's a prop. Pulse has none of those.",
      },
    }),
  ]);

  await prisma.follow.createMany({
    data: [
      { followerId: alex.id, followingId: jordan.id },
      { followerId: alex.id, followingId: sam.id },
      { followerId: jordan.id, followingId: alex.id },
      { followerId: jordan.id, followingId: riley.id },
      { followerId: sam.id, followingId: alex.id },
      { followerId: riley.id, followingId: jordan.id },
      { followerId: riley.id, followingId: sam.id },
    ],
  });

  await prisma.like.createMany({
    data: [
      { userId: jordan.id, postId: posts[0].id },
      { userId: sam.id, postId: posts[0].id },
      { userId: riley.id, postId: posts[0].id },
      { userId: alex.id, postId: posts[1].id },
      { userId: sam.id, postId: posts[1].id },
      { userId: jordan.id, postId: posts[2].id },
      { userId: alex.id, postId: posts[3].id },
      { userId: jordan.id, postId: posts[4].id },
    ],
  });

  await prisma.comment.createMany({
    data: [
      {
        userId: jordan.id,
        postId: posts[0].id,
        content: "Clone-and-run is the real demo. Nice work.",
      },
      {
        userId: sam.id,
        postId: posts[0].id,
        content: "Local-first for the win.",
      },
      {
        userId: alex.id,
        postId: posts[1].id,
        content: "This is exactly why I built Pulse.",
      },
      {
        userId: riley.id,
        postId: posts[2].id,
        content: "Recruiters will thank you.",
      },
    ],
  });

  await prisma.notification.createMany({
    data: [
      {
        type: "like",
        message: "liked your post",
        recipientId: alex.id,
        actorId: jordan.id,
        postId: posts[0].id,
      },
      {
        type: "comment",
        message: "commented on your post",
        recipientId: alex.id,
        actorId: sam.id,
        postId: posts[0].id,
      },
      {
        type: "follow",
        message: "started following you",
        recipientId: alex.id,
        actorId: jordan.id,
      },
      {
        type: "like",
        message: "liked your post",
        recipientId: jordan.id,
        actorId: alex.id,
        postId: posts[1].id,
      },
    ],
  });

  console.log("Seeded Pulse demo data.");
  console.log("Demo logins (password for all): password123");
  console.log("  alex@pulse.app / jordan@pulse.app / sam@pulse.app / riley@pulse.app");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
