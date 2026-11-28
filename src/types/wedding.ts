export type AttendanceStatus = "attending" | "not_attending" | "tentative";

export type SessionChoice = "akad" | "resepsi" | "both";

export type AttendanceBadge = AttendanceStatus | "guest";

export type EventPhase = "UPCOMING" | "LIVE_TODAY" | "CONCLUDED";

export interface RsvpRecord {
  id: string;
  guest_name: string;
  attendance_status: AttendanceStatus;
  pax_count: number;
  session_choice: SessionChoice;
  created_at: string;
}

export interface WishRecord {
  id: string;
  rsvp_id: string | null;
  guest_name: string;
  message: string;
  attendance_badge: AttendanceBadge;
  is_visible: boolean;
  client_mutation_id?: string | null;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  loreDate: string;
  aspectRatio: "3/4" | "4/3" | "16/9" | "1/1";
  width: number;
  height: number;
  gridSpan?: string;
}

export interface LoveStoryChapter {
  id: string;
  chapterNumber: string;
  year: string;
  location: string;
  title: string;
  subtitle: string;
  narrative: string;
  imageSrc: string;
  imageAlt: string;
}

export interface DressCodeSwatch {
  id: string;
  name: string;
  loreLabel: string;
  hex: string;
  description: string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  cardTitle: string;
  accountNumber: string;
  accountHolder: string;
  branch: string;
}

export interface LiveStreamPlatform {
  id: "youtube" | "instagram" | "zoom";
  name: string;
  handleOrLabel: string;
  url: string;
  meetingId?: string;
  passcode?: string;
  description: string;
}

export interface CoupleMember {
  role: "groom" | "bride";
  fullName: string;
  monogram: string;
  loreTitle: string;
  parentsLine: string;
  socialHandle: string;
  socialUrl: string;
  portraitSrc: string;
  portraitAlt: string;
  quote: string;
}

export interface EventSession {
  id: "akad" | "resepsi";
  title: string;
  loreTitle: string;
  dateLabel: string;
  timeLabel: string;
  startIso: string;
  endIso: string;
  venueName: string;
  venueAddress: string;
}

export interface ProtocolGuidance {
  id: string;
  title: string;
  loreTag: string;
  summary: string;
}

export interface WeddingConfig {
  coupleHeadline: string;
  weddingDateLabel: string;
  countdownTargetIso: string;
  eventEndIso: string;
  coverHeroSrc: string;
  ogCoverSrc: string;
  audio: {
    src: string;
    title: string;
    composer: string;
  };
  couple: {
    groom: CoupleMember;
    bride: CoupleMember;
  };
  loveStory: LoveStoryChapter[];
  events: {
    akad: EventSession;
    resepsi: EventSession;
  };
  venue: {
    name: string;
    districtLabel: string;
    address: string;
    coordinatesLabel: string;
    latitude: number;
    longitude: number;
    googleMapsUrl: string;
    wazeUrl: string;
  };
  protocol: {
    dressCodeNote: string;
    swatches: DressCodeSwatch[];
    guidelines: ProtocolGuidance[];
  };
  gallery: GalleryItem[];
  preweddingVideo: {
    title: string;
    loreSubtitle: string;
    durationLabel: string;
    mp4Src: string;
    posterSrc: string;
    youtubeFallbackUrl: string;
  };
  gift: {
    accounts: BankAccount[];
    qris: {
      merchantName: string;
      nmid: string;
      imageSrc: string;
    };
    physicalAddress: {
      recipient: string;
      addressLine: string;
      note: string;
    };
  };
  liveStreams: LiveStreamPlatform[];
}
