"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createSession,
  destroySession,
  registerUser,
  verifyCredentials,
} from "@/lib/auth";
import { prisma } from "@/lib/db";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  name: z.string().min(2).max(60),
  username: z
    .string()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only use letters, numbers, and _"),
  email: z.string().email(),
  password: z.string().min(6).max(72),
});

export type ActionState = {
  error?: string;
  success?: string;
};

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Enter a valid email and password." };
  }

  const user = await verifyCredentials(
    parsed.data.email.toLowerCase(),
    parsed.data.password,
  );

  if (!user) {
    return { error: "Invalid email or password." };
  }

  await createSession(user.id);
  redirect("/feed");
}

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid registration." };
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { email: parsed.data.email.toLowerCase() },
        { username: parsed.data.username.toLowerCase() },
      ],
    },
  });

  if (existing) {
    return { error: "Email or username is already taken." };
  }

  const user = await registerUser(parsed.data);
  await createSession(user.id);
  redirect("/feed");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
