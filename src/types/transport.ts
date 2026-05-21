export interface Stop {
  id: string;
  name: string;
  location: { latitude: number; longitude: number };
}

export interface Departure {
  tripId: string;
  direction?: string;
  provenance?: string;
  line: { name: string; product: string };
  when: string | null;
  plannedWhen: string;
  delay: number | null;
  platform: string | null;
  plannedPlatform: string | null;
  stop: Stop;
}
