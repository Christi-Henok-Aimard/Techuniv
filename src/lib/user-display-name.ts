type UserIdentity = {
  email?: string;
  user_metadata?: Record<string, unknown> | null;
};

export function getUserDisplayName(user: UserIdentity) {
  const metadataName =
    user.user_metadata?.first_name ??
    user.user_metadata?.full_name ??
    user.user_metadata?.name;
  if (typeof metadataName === "string" && metadataName.trim()) {
    return metadataName.trim().split(/\s+/)[0];
  }

  const emailName = user.email?.split("@")[0]?.split(/[._+-]/)[0];
  if (!emailName) return "Mon compte";
  return `${emailName.charAt(0).toLocaleUpperCase("fr-FR")}${emailName.slice(1)}`;
}
