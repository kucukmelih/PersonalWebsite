const defaultOrigin = "https://melihkucuk.com";

export function resolveDeployment(env = process.env) {
  const target = env.VERCEL_TARGET_ENV || env.VERCEL_ENV;
  const onVercel = env.VERCEL === "1" || Boolean(target);
  const indexable = onVercel
    ? target === "production"
    : env.SITE_MODE === "production";

  const origin = new URL(env.SITE_ORIGIN || defaultOrigin);
  if (origin.protocol !== "https:" || origin.href !== origin.origin + "/") {
    throw new Error("SITE_ORIGIN bir HTTPS kökeni olmalı. Yol, sorgu ve kimlik bilgisi eklemeyin.");
  }

  return { indexable, origin: origin.origin };
}

export const deployment = resolveDeployment();
