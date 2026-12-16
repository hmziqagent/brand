import type { APIRoute } from "astro";
import { ogPng } from "../lib/og";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(new Uint8Array(ogPng(null)), { headers: { "content-type": "image/png" } });
