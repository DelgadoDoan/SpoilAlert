// actions/auth.ts
"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import { db } from "@/db"; // Path to your instantiated Drizzle db object
import { users } from "@/db/schema"; // Path to your schema export
import { createSession, deleteSession } from "@/lib/session";

export type FormState = {
  error?: string;
  success?: boolean;
} | null;

export async function signup(prevState: FormState, formData: FormData): Promise<FormState> {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  // 1. Validate inputs basic fields
  if (!username || !password) {
    return { error: "All fields are required." };
  }

  try {
    // 2. Verify user uniqueness
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .then(res => res[0]); // Note: use .then(res => res[0]) if using Postgres/MySQL instead of SQLite's .then(res => res[0])

    if (existingUser) {
      return { error: "Username is already taken." };
    }

    // 3. Securely hash the plain text password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 4. Insert user into Database via Drizzle
    const [newUser] = await db
      .insert(users)
      .values({
        username,
        passwordHash: hashedPassword, // Match this to your schema column name
      })
      .returning({ id: users.id, username: users.username });

    // 5. Generate and set stateless JWT token in HttpOnly cookies
    await createSession(newUser.id.toString(), newUser.username);

  } catch (err) {
    return { error: "Something went wrong during sign up." };
  }

  // 6. Forward authenticated user
  redirect("/");
}

export async function signin(prevState: FormState, formData: FormData): Promise<FormState> {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  if (!username || !password) {
    return { error: "All fields are required." };
  }

  try {
    // 1. Fetch user profile from database
    const user = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .then(res => res[0]); // Use .then(res => res[0]) if you are using Postgres/MySQL instead of SQLite

    if (!user) {
      return { error: "Invalid username or password." };
    }

    // 2. Validate hashed password comparison securely
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return { error: "Invalid username or password." };
    }

    // 3. Mint stateless JWT cookie payload
    await createSession(user.id.toString(), user.username);

  } catch (err) {
    return { error: "An unexpected error occurred during login." };
  }

  redirect("/");
}

export async function signout() {
  await deleteSession();
  redirect("/login");
}