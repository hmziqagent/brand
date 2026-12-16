import type { Actions } from "./$types";
import { fail, redirect } from "@sveltejs/kit";
import { signUpSchema } from "#lib/auth-schemas.js";
import { invalid } from "#lib/auth-form.svelte.js";

export const actions = {
  signUp: async ({ request }) => {
    const posted = Object.fromEntries(await request.formData()) as Record<string, string>;
    const parsed = signUpSchema.safeParse(posted);
    const keep = { name: posted.name, email: posted.email };
    if (!parsed.success) {
      return fail(400, { values: keep, form: invalid(parsed.error) });
    }
    if (parsed.data.email === "taken@lovelace.dev") {
      return fail(400, {
        values: keep,
        form: { field: "email", message: "There's already an account with this email. Sign in instead." },
      });
    }
    return redirect(303, `/app/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
  },
} satisfies Actions;
