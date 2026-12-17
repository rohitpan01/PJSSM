export type UserRole = 'visitor' | 'parent' | 'student' | 'admin';

export type NoticeCategory = 'Circulars' | 'Exams' | 'Admissions' | 'Holidays';

export interface MediaAsset {
  /** 'default' points to a bundled static image path or empty string for SVG crest; 'supabase' points to a public URL in pjssm-media */
  source: 'default' | 'supabase';
  /** Bundled asset URL when source === 'default', or public URL when source === 'supabase' */
  value: string;
  /** Storage path in pjssm-media bucket for clean deletion on replace/delete */
  storagePath?: string;
  alt: string;
  caption?: string;
  fit: 'cover' | 'contain';
}

export interface AttachmentFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  /** Public download/preview URL in Supabase Storage */
  url: string;
  /** Storage path in pjssm-media bucket */
  storagePath?: string;
  uploadedAt: string;
}

export interface ThemeConfig {
  presetId: string;
  primaryColor: string;
  accentColor: string;
  creamColor: string;
}

export interface SectionVisibility {
  about: boolean;
  academics: boolean;
  magazine: boolean;
  events: boolean;
  gallery: boolean;
  notices: boolean;
}

export interface AcademicWing {
  id: string;
  indexLabel: string;
  title: string;
  classesRange: string;
  description: string;
  subjectsHighlight: string;
}

export interface EventProgram {
  id: string;
  title: string;
  dateLabel: string;
  category: string;
  summary: string;
  fullStory: string;
  image: MediaAsset;
  attachments: AttachmentFile[];
}

export interface NoticeItem {
  id: string;
  title: string;
  category: NoticeCategory;
  date: string;
  pinned?: boolean;
  description: string;
  attachments: AttachmentFile[];
}

export interface GalleryPhoto {
  id: string;
  title: string;
  dateLabel: string;
  image: MediaAsset;
}

export interface MagazineIssue {
  id?: string;
  kicker: string;
  title: string;
  issueLabel: string;
  editorNote: string;
  summary: string;
  fullEditorial: string;
  coverImage: MediaAsset;
  attachments: AttachmentFile[];
}

export interface SiteConfig {
  version: number;
  theme: ThemeConfig;
  visibility: SectionVisibility;
  identity: {
    schoolName: string;
    shortName: string;
    address: string;
    udiseBadge: string;
    classesLabel: string;
    establishedYear: string;
    udiseCode: string;
    phone: string;
    email: string;
    officeHours: string;
    principalMessageAttribution: string;
    logo: MediaAsset;
  };
  hero: {
    kicker: string;
    headline: string;
    intro: string;
    featuredCardTitle: string;
    featuredCardSubtitle: string;
    featuredImage: MediaAsset;
  };
  about: {
    sectionKicker: string;
    heading: string;
    missionParagraphOne: string;
    missionParagraphTwo: string;
    pullQuote: string;
    campusImage: MediaAsset;
  };
  academics: {
    sectionKicker: string;
    heading: string;
    subtitle: string;
    wings: AcademicWing[];
  };
  magazine: MagazineIssue;
  eventsSection: {
    sectionKicker: string;
    heading: string;
    subtitle: string;
    items: EventProgram[];
  };
  gallerySection: {
    sectionKicker: string;
    heading: string;
    subtitle: string;
    items: GalleryPhoto[];
  };
  noticesSection: {
    sectionKicker: string;
    heading: string;
    subtitle: string;
    items: NoticeItem[];
  };
  footer: {
    tagline: string;
    copyrightText: string;
  };
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}
