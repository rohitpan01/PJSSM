import { DEFAULT_SITE_CONFIG } from '../data/defaultSiteConfig';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AttachmentFile,
  EventProgram,
  MagazineIssue,
  NoticeCategory,
  NoticeItem,
  SiteConfig,
} from '../types/site';

interface SiteConfigRow {
  id: number;
  school_name: string;
  short_name: string;
  address: string;
  udise_badge: string;
  hero_headline: string;
  hero_intro: string;
  hero_image_url: string | null;
  hero_image_path: string | null;
  logo_url: string | null;
  logo_path: string | null;
  theme_json: Partial<SiteConfig['theme']> | null;
  identity_json: Partial<SiteConfig['identity']> | null;
  hero_json: Partial<SiteConfig['hero']> | null;
  about_json: Partial<SiteConfig['about']> | null;
  academics_json: Partial<SiteConfig['academics']> | null;
  gallery_json: Partial<SiteConfig['gallerySection']> | null;
  visibility_json: (Partial<SiteConfig['visibility']> & {
    eventsSectionMeta?: Pick<SiteConfig['eventsSection'], 'sectionKicker' | 'heading' | 'subtitle'>;
    noticesSectionMeta?: Pick<SiteConfig['noticesSection'], 'sectionKicker' | 'heading' | 'subtitle'>;
    eventsInitialized?: boolean;
    noticesInitialized?: boolean;
  }) | null;
  footer_json: Partial<SiteConfig['footer']> | null;
}

interface EventRow {
  id: string;
  title: string;
  date: string;
  category: string;
  summary: string | null;
  description: string;
  cover_image_url: string | null;
  cover_image_path: string | null;
  attachments: AttachmentFile[] | null;
  sort_order: number | null;
}

interface NoticeRow {
  id: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  pinned: boolean | null;
  file_url: string | null;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  attachments: AttachmentFile[] | null;
  sort_order: number | null;
}

interface MagazineRow {
  id: string;
  kicker: string | null;
  title: string;
  issue_label: string | null;
  editor_note: string | null;
  summary: string;
  editorial_text: string;
  cover_image_url: string | null;
  cover_image_path: string | null;
  pdf_url: string | null;
  pdf_path: string | null;
  pdf_name: string | null;
  pdf_size: number | null;
  attachments: AttachmentFile[] | null;
}

export async function fetchLiveSiteConfig(): Promise<{
  config: SiteConfig;
  eventsInitialized: boolean;
  noticesInitialized: boolean;
}> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      config: DEFAULT_SITE_CONFIG,
      eventsInitialized: false,
      noticesInitialized: false,
    };
  }

  const [siteRes, eventsRes, noticesRes, magRes] = await Promise.all([
    supabase.from('site_config').select('*').eq('id', 1).maybeSingle(),
    supabase
      .from('events')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('notices')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('magazine_issues')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  let merged: SiteConfig = {
    ...DEFAULT_SITE_CONFIG,
    theme: { ...DEFAULT_SITE_CONFIG.theme },
    visibility: { ...DEFAULT_SITE_CONFIG.visibility },
    identity: { ...DEFAULT_SITE_CONFIG.identity },
    hero: { ...DEFAULT_SITE_CONFIG.hero },
    about: { ...DEFAULT_SITE_CONFIG.about },
    academics: { ...DEFAULT_SITE_CONFIG.academics },
    magazine: { ...DEFAULT_SITE_CONFIG.magazine },
    eventsSection: { ...DEFAULT_SITE_CONFIG.eventsSection },
    gallerySection: { ...DEFAULT_SITE_CONFIG.gallerySection },
    noticesSection: { ...DEFAULT_SITE_CONFIG.noticesSection },
    footer: { ...DEFAULT_SITE_CONFIG.footer },
  };

  let eventsInitialized = false;
  let noticesInitialized = false;

  const siteRow = siteRes.data as SiteConfigRow | null;
  if (siteRow) {
    const visJson = siteRow.visibility_json ?? {};
    eventsInitialized = Boolean(visJson.eventsInitialized);
    noticesInitialized = Boolean(visJson.noticesInitialized);

    merged = {
      ...merged,
      theme: {
        ...merged.theme,
        ...(siteRow.theme_json ?? {}),
      },
      visibility: {
        about: visJson.about ?? merged.visibility.about,
        academics: visJson.academics ?? merged.visibility.academics,
        magazine: visJson.magazine ?? merged.visibility.magazine,
        events: visJson.events ?? merged.visibility.events,
        gallery: visJson.gallery ?? merged.visibility.gallery,
        notices: visJson.notices ?? merged.visibility.notices,
      },
      identity: {
        ...merged.identity,
        ...(siteRow.identity_json ?? {}),
        schoolName: siteRow.school_name || merged.identity.schoolName,
        shortName: siteRow.short_name || merged.identity.shortName,
        address: siteRow.address || merged.identity.address,
        udiseBadge: siteRow.udise_badge || merged.identity.udiseBadge,
        logo: siteRow.logo_url
          ? {
              ...(siteRow.identity_json?.logo ?? merged.identity.logo),
              source: 'supabase',
              value: siteRow.logo_url,
              storagePath: siteRow.logo_path ?? undefined,
            }
          : siteRow.identity_json?.logo ?? merged.identity.logo,
      },
      hero: {
        ...merged.hero,
        ...(siteRow.hero_json ?? {}),
        headline: siteRow.hero_headline || merged.hero.headline,
        intro: siteRow.hero_intro || merged.hero.intro,
        featuredImage: siteRow.hero_image_url
          ? {
              ...(siteRow.hero_json?.featuredImage ?? merged.hero.featuredImage),
              source: 'supabase',
              value: siteRow.hero_image_url,
              storagePath: siteRow.hero_image_path ?? undefined,
            }
          : siteRow.hero_json?.featuredImage ?? merged.hero.featuredImage,
      },
      about: {
        ...merged.about,
        ...(siteRow.about_json ?? {}),
      },
      academics: {
        ...merged.academics,
        ...(siteRow.academics_json ?? {}),
        wings: siteRow.academics_json?.wings ?? merged.academics.wings,
      },
      gallerySection: {
        ...merged.gallerySection,
        ...(siteRow.gallery_json ?? {}),
        items: siteRow.gallery_json?.items ?? merged.gallerySection.items,
      },
      eventsSection: {
        ...merged.eventsSection,
        ...(visJson.eventsSectionMeta ?? {}),
      },
      noticesSection: {
        ...merged.noticesSection,
        ...(visJson.noticesSectionMeta ?? {}),
      },
      footer: {
        ...merged.footer,
        ...(siteRow.footer_json ?? {}),
      },
    };
  }

  const eventRows = (eventsRes.data as EventRow[] | null) ?? [];
  if (eventRows.length > 0 || eventsInitialized) {
    eventsInitialized = true;
    merged.eventsSection.items = eventRows.map((row) => ({
      id: row.id,
      title: row.title,
      dateLabel: row.date,
      category: row.category,
      summary: row.summary || row.description.slice(0, 140),
      fullStory: row.description,
      image: row.cover_image_url
        ? {
            source: 'supabase',
            value: row.cover_image_url,
            storagePath: row.cover_image_path ?? undefined,
            alt: row.title,
            fit: 'cover',
          }
        : { ...DEFAULT_SITE_CONFIG.hero.featuredImage, alt: row.title },
      attachments: Array.isArray(row.attachments) ? row.attachments : [],
    }));
  }

  const noticeRows = (noticesRes.data as NoticeRow[] | null) ?? [];
  if (noticeRows.length > 0 || noticesInitialized) {
    noticesInitialized = true;
    merged.noticesSection.items = noticeRows.map((row) => {
      let attachments: AttachmentFile[] = Array.isArray(row.attachments) ? row.attachments : [];
      if (attachments.length === 0 && row.file_url) {
        attachments = [
          {
            id: `att_${row.id}`,
            name: row.file_name || 'Document.pdf',
            mimeType: 'application/pdf',
            size: row.file_size || 0,
            url: row.file_url,
            storagePath: row.file_path ?? undefined,
            uploadedAt: row.date,
          },
        ];
      }
      return {
        id: row.id,
        title: row.title,
        date: row.date,
        category: (row.category as NoticeCategory) || 'Circulars',
        pinned: Boolean(row.pinned),
        description: row.summary,
        attachments,
      };
    });
  }

  const magRow = magRes.data as MagazineRow | null;
  if (magRow) {
    let attachments: AttachmentFile[] = Array.isArray(magRow.attachments) ? magRow.attachments : [];
    if (attachments.length === 0 && magRow.pdf_url) {
      attachments = [
        {
          id: `mag_att_${magRow.id}`,
          name: magRow.pdf_name || 'Scholars_Voice.pdf',
          mimeType: 'application/pdf',
          size: magRow.pdf_size || 0,
          url: magRow.pdf_url,
          storagePath: magRow.pdf_path ?? undefined,
          uploadedAt: magRow.issue_label || '2026',
        },
      ];
    }

    merged.magazine = {
      ...merged.magazine,
      id: magRow.id,
      kicker: magRow.kicker || merged.magazine.kicker,
      title: magRow.title,
      issueLabel: magRow.issue_label || merged.magazine.issueLabel,
      editorNote: magRow.editor_note || merged.magazine.editorNote,
      summary: magRow.summary,
      fullEditorial: magRow.editorial_text,
      coverImage: magRow.cover_image_url
        ? {
            source: 'supabase',
            value: magRow.cover_image_url,
            storagePath: magRow.cover_image_path ?? undefined,
            alt: magRow.title,
            fit: 'cover',
          }
        : merged.magazine.coverImage,
      attachments,
    };
  }

  return {
    config: merged,
    eventsInitialized,
    noticesInitialized,
  };
}

export async function persistSiteConfigRow(
  config: SiteConfig,
  flags: { eventsInitialized: boolean; noticesInitialized: boolean }
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  const payload = {
    id: 1,
    school_name: config.identity.schoolName,
    short_name: config.identity.shortName,
    address: config.identity.address,
    udise_badge: config.identity.udiseBadge,
    hero_headline: config.hero.headline,
    hero_intro: config.hero.intro,
    hero_image_url:
      config.hero.featuredImage.source === 'supabase' ? config.hero.featuredImage.value : null,
    hero_image_path:
      config.hero.featuredImage.source === 'supabase'
        ? config.hero.featuredImage.storagePath ?? null
        : null,
    logo_url: config.identity.logo.source === 'supabase' ? config.identity.logo.value : null,
    logo_path:
      config.identity.logo.source === 'supabase' ? config.identity.logo.storagePath ?? null : null,
    theme_json: config.theme,
    identity_json: config.identity,
    hero_json: config.hero,
    about_json: config.about,
    academics_json: config.academics,
    gallery_json: config.gallerySection,
    visibility_json: {
      ...config.visibility,
      eventsSectionMeta: {
        sectionKicker: config.eventsSection.sectionKicker,
        heading: config.eventsSection.heading,
        subtitle: config.eventsSection.subtitle,
      },
      noticesSectionMeta: {
        sectionKicker: config.noticesSection.sectionKicker,
        heading: config.noticesSection.heading,
        subtitle: config.noticesSection.subtitle,
      },
      eventsInitialized: flags.eventsInitialized,
      noticesInitialized: flags.noticesInitialized,
    },
    footer_json: config.footer,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from('site_config').upsert(payload, { onConflict: 'id' });
  if (error) {
    throw new Error(error.message);
  }
}

export async function syncEventsToSupabase(
  items: EventProgram[],
  previousIds: string[]
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  const currentIds = new Set(items.map((i) => i.id));
  const removedIds = previousIds.filter((id) => !currentIds.has(id));

  if (removedIds.length > 0) {
    const { error: delError } = await supabase.from('events').delete().in('id', removedIds);
    if (delError) throw new Error(delError.message);
  }

  if (items.length > 0) {
    const rows = items.map((item, idx) => ({
      id: item.id,
      title: item.title,
      date: item.dateLabel,
      category: item.category,
      summary: item.summary,
      description: item.fullStory,
      cover_image_url: item.image.source === 'supabase' ? item.image.value : null,
      cover_image_path: item.image.source === 'supabase' ? item.image.storagePath ?? null : null,
      attachments: item.attachments,
      sort_order: idx,
    }));
    const { error } = await supabase.from('events').upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
}

export async function syncNoticesToSupabase(
  items: NoticeItem[],
  previousIds: string[]
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  const currentIds = new Set(items.map((i) => i.id));
  const removedIds = previousIds.filter((id) => !currentIds.has(id));

  if (removedIds.length > 0) {
    const { error: delError } = await supabase.from('notices').delete().in('id', removedIds);
    if (delError) throw new Error(delError.message);
  }

  if (items.length > 0) {
    const rows = items.map((item, idx) => {
      const primaryFile = item.attachments[0] ?? null;
      return {
        id: item.id,
        title: item.title,
        date: item.date,
        category: item.category,
        summary: item.description,
        pinned: Boolean(item.pinned),
        file_url: primaryFile?.url ?? null,
        file_path: primaryFile?.storagePath ?? null,
        file_name: primaryFile?.name ?? null,
        file_size: primaryFile?.size ?? null,
        attachments: item.attachments,
        sort_order: idx,
      };
    });
    const { error } = await supabase.from('notices').upsert(rows, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
}

export async function persistMagazineToSupabase(magazine: MagazineIssue): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;

  const primaryPdf = magazine.attachments[0] ?? null;
  const payload = {
    id: magazine.id || 'current-issue',
    kicker: magazine.kicker,
    title: magazine.title,
    issue_label: magazine.issueLabel,
    editor_note: magazine.editorNote,
    summary: magazine.summary,
    editorial_text: magazine.fullEditorial,
    cover_image_url:
      magazine.coverImage.source === 'supabase' ? magazine.coverImage.value : null,
    cover_image_path:
      magazine.coverImage.source === 'supabase'
        ? magazine.coverImage.storagePath ?? null
        : null,
    pdf_url: primaryPdf?.url ?? null,
    pdf_path: primaryPdf?.storagePath ?? null,
    pdf_name: primaryPdf?.name ?? null,
    pdf_size: primaryPdf?.size ?? null,
    attachments: magazine.attachments,
  };

  const { error } = await supabase.from('magazine_issues').upsert(payload, { onConflict: 'id' });
  if (error) throw new Error(error.message);
}
