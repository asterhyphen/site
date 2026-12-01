export function decodeEntities(value: string) {
  return value
    .replace(/&#58;/g, ":")
    .replace(/&#64;/g, "@")
    .replace(/&#46;/g, ".");
}
