"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, createSession, destroySession, requireAdmin } from "@/lib/auth";
import * as content from "@/lib/content";
import { slugify } from "@/lib/format";
import { coerce, isListSection, listSections, profileFields } from "@/lib/schemas";
import type { BlogPost, Profile } from "@/lib/types";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

function fail(err: unknown): ActionResult {
  console.error(err);
  // Supabase errors are plain objects with a message, not Error instances.
  const message = err && typeof err === "object" && "message" in err ? String(err.message) : "";
  return { ok: false, error: message || "Something went wrong." };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validId = (id: unknown) => (typeof id === "string" && UUID.test(id) ? id : undefined);

function refreshSite() {
  revalidatePath("/", "layout");
}

/* ---------- Auth ---------- */

export async function login(_prev: string | null, formData: FormData): Promise<string | null> {
  const password = String(formData.get("password") ?? "");
  if (!process.env.ADMIN_PASSWORD) return "ADMIN_PASSWORD is not set on the server.";
  if (!checkPassword(password)) return "Wrong password.";
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ---------- Profile & sections ---------- */

export async function saveProfile(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  try {
    await content.saveProfile(coerce(profileFields, input) as Profile);
    refreshSite();
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

/** Set (or clear, with "") the profile picture and/or cover photo. */
export async function saveProfilePhotos(input: { avatar?: string; cover?: string }): Promise<ActionResult> {
  await requireAdmin();
  const photos: Partial<Profile> = {};
  for (const key of ["avatar", "cover"] as const) {
    const value = input[key];
    if (value === undefined) continue;
    if (typeof value !== "string" || (value && !/^(https:\/\/|\/)[^\s"'<>]*$/.test(value))) {
      return { ok: false, error: "Invalid image URL." };
    }
    photos[key] = value;
  }
  try {
    await content.saveProfile(photos);
    refreshSite();
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

export async function saveSection(section: string, items: unknown): Promise<ActionResult> {
  await requireAdmin();
  if (!isListSection(section) || !Array.isArray(items)) {
    return { ok: false, error: "Invalid section." };
  }
  try {
    const { fields } = listSections[section];
    await content.saveSection(
      section,
      items.map((item) => ({ ...coerce(fields, item), id: validId(item?.id) }))
    );
    refreshSite();
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}

/* ---------- Blogs ---------- */

export async function saveBlog(input: Partial<BlogPost>): Promise<ActionResult> {
  await requireAdmin();
  try {
    const title = String(input.title ?? "").trim();
    if (!title) return { ok: false, error: "Title is required." };

    const id = validId(input.id) ?? randomUUID();
    let slug = slugify(String(input.slug ?? "") || title) || id.slice(0, 8);
    if (await content.slugTaken(slug, id)) slug = `${slug}-${id.slice(0, 4)}`;

    await content.upsertBlog({
      id,
      slug,
      title,
      excerpt: String(input.excerpt ?? "").trim(),
      content: String(input.content ?? ""),
      cover: String(input.cover ?? "").trim(),
      published: Boolean(input.published),
    });
    refreshSite();
    return { ok: true, id };
  } catch (err) {
    return fail(err);
  }
}

export async function deleteBlog(id: string): Promise<ActionResult> {
  await requireAdmin();
  const valid = validId(id);
  if (!valid) return { ok: false, error: "Invalid post." };
  try {
    await content.deleteBlog(valid);
    refreshSite();
    return { ok: true };
  } catch (err) {
    return fail(err);
  }
}
