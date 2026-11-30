// The workspace name is the band or artist name ("Polite Rebels"). New
// workspaces start with an automatic "<name>'s Workspace" until the owner
// renames them in Settings, and that reads badly under a song title, so it is
// not shown as an artist.
export function artistNameFromWorkspace(name: string | null | undefined): string {
  const trimmed = name?.trim() ?? '';
  if (!trimmed) return '';
  if (/['’]s workspace$/i.test(trimmed)) return '';
  return trimmed;
}
