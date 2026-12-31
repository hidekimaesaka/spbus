export interface Announcement {
  id: string;
  enabled: boolean;
  title: string;
  message: string;
}

// Replace null with an enabled announcement and a new ID for a future release.
export const announcement: Announcement | null = null;
