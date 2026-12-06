export interface Venue {
  venueId?: number;
  venueCode: string;
  venueName: string;
  address?: string;
  city: string;
  capacity: number;
  facilities?: string;
}

export interface EventItem {
  eventId?: number;
  eventCode: string;
  eventName: string;
  eventType: string;
  startDate: string;
  endDate: string;
  description?: string;
  eventStatus: 'PLANNED' | 'OPEN' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
  maxCapacity: number;
}

export interface Speaker {
  speakerId?: number;
  speakerName: string;
  organisation?: string;
  email: string;
  phone?: string;
  expertise?: string;
}

export interface Session {
  sessionId?: number;
  event: { eventId: number; eventName?: string };
  venue: { venueId: number; venueName?: string };
  speaker: { speakerId: number; speakerName?: string };
  sessionTitle: string;
  startDateTime: string;
  endDateTime: string;
  sessionCapacity: number;
}

export interface Registration {
  registrationId?: number;
  event: { eventId: number; eventName?: string };
  attendeeName: string;
  attendeeEmail: string;
  phone?: string;
  registrationDate?: string;
  registrationStatus?: 'CONFIRMED' | 'CANCELLED';
}