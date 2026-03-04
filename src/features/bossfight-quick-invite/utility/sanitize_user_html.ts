export function sanitizeUserHtml(html: string): string {
  return html.replace(
    /src="(?!https?:\/\/)([^"]+)"/g,
    'src="https://prisonstruggle.com/$1"'
  );
}