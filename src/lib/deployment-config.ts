export type PublicDatabaseState =
  | "sin configurar"
  | "URL inválida"
  | "URL de PostgreSQL inválida"
  | "verificada";

export function inspectPublicDatabase(value: string | undefined) {
  const configured = value?.trim();
  if (!configured) return "sin configurar" satisfies PublicDatabaseState;

  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    return "URL inválida" satisfies PublicDatabaseState;
  }

  if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
    return "URL de PostgreSQL inválida" satisfies PublicDatabaseState;
  }
  return "verificada" satisfies PublicDatabaseState;
}
