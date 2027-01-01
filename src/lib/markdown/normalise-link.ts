export function normaliseLink(input: string) {
  let link = input.trim();

  if (!/^(https?:\/\/|mailto:)/i.test(link)) {
    if (/^[a-z]+:\/\//i.test(link)) {
      return null;
    }
    link = "https://" + link;
  }

  try {
    return new URL(link).href;
  } catch {
    return null;
  }
}
