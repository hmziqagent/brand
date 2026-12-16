import { defineParams } from "@sveltejs/kit/params";

export const params = defineParams({
  content: (param) => (param.endsWith(".md") || param.endsWith(".txt") ? undefined : param),
});
