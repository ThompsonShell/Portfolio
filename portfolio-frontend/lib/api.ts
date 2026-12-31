import type { Locale } from "./i18n/dictionaries";
import type {
  About,
  CoffeeRequestPayload,
  CoffeeRequestResponse,
  Course,
  CourseDetail,
  Lecture,
  Mentor,
  PaginatedResponse,
  PostDetail,
  PostSummary,
  SiteStats,
  ViewResponse,
  Work,
  WorkDetail,
  WorkType,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

/** Builds `?lang=…&foo=…`, dropping empty values. */
function query(locale: Locale | undefined, extra: Record<string, string | undefined> = {}) {
  const params = new URLSearchParams();
  if (locale) params.set("lang", locale);
  for (const [key, value] of Object.entries(extra)) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** Sends a JSON request to the API; throws ApiError on a non-2xx status. */
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    cache: "no-store",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!res.ok) {
    throw new ApiError(res.status, `API error: ${res.status} ${res.statusText}`);
  }

  return res.json() as Promise<T>;
}

/** Loads every page of a paginated list. The API returns 20 rows at a time, and
 *  the site has no pager, so stopping at page one would hide the rest.
 *  Pages are requested by number because `next` holds the API's own idea of its
 *  host, which can differ from API_URL behind a proxy. */
async function fetchAll<T>(endpoint: string): Promise<T[]> {
  const separator = endpoint.includes("?") ? "&" : "?";
  const results: T[] = [];
  for (let page = 1; ; page += 1) {
    const data = await fetchApi<PaginatedResponse<T>>(
      page === 1 ? endpoint : `${endpoint}${separator}page=${page}`
    );
    results.push(...data.results);
    if (!data.next) return results;
  }
}

// ── Works (formerly Projects) ─────────────────────────────

/** All works, optionally filtered by type or technology. */
export async function getWorks(
  locale?: Locale,
  filters: { type?: WorkType | "all"; tag?: string } = {}
): Promise<Work[]> {
  const type = filters.type && filters.type !== "all" ? filters.type : undefined;
  return fetchAll<Work>(
    `/works/${query(locale, { type, tag: filters.tag })}`
  );
}

/** Only the works marked as featured. */
export async function getFeaturedWorks(locale?: Locale): Promise<Work[]> {
  return fetchAll<Work>(
    `/works/${query(locale, { featured: "true" })}`
  );
}

/** One work with its full case study. */
export async function getWork(slug: string, locale?: Locale): Promise<WorkDetail> {
  return fetchApi<WorkDetail>(`/works/${slug}/${query(locale)}`);
}

// ── Mentors ───────────────────────────────────────────────

/** All mentors, or only the featured ones. */
export async function getMentors(locale?: Locale, featuredOnly = false): Promise<Mentor[]> {
  return fetchAll<Mentor>(
    `/mentors/${query(locale, { featured: featuredOnly ? "true" : undefined })}`
  );
}

// ── Blog ──────────────────────────────────────────────────

/** All published posts, newest first, without their bodies. */
export async function getPosts(locale?: Locale): Promise<PostSummary[]> {
  return fetchAll<PostSummary>(`/blog/${query(locale)}`);
}

/** One post including its Markdown body. */
export async function getPost(slug: string, locale?: Locale): Promise<PostDetail> {
  return fetchApi<PostDetail>(`/blog/${slug}/${query(locale)}`);
}

// ── Lectures ──────────────────────────────────────────────

/** Lessons in course order, optionally filtered. */
export async function getLectures(
  locale?: Locale,
  filters: { category?: string; search?: string } = {}
): Promise<Lecture[]> {
  const category =
    filters.category && filters.category !== "All" ? filters.category : undefined;
  return fetchAll<Lecture>(
    `/lectures/${query(locale, { category, search: filters.search })}`
  );
}

/** One lesson. */
export async function getLecture(id: string, locale?: Locale): Promise<Lecture> {
  return fetchApi<Lecture>(`/lectures/${id}/${query(locale)}`);
}

// ── Courses ───────────────────────────────────────────────

/** Course cards, without their lessons. */
export async function getCourses(
  locale?: Locale,
  filters: { category?: string; featured?: boolean } = {}
): Promise<Course[]> {
  const category =
    filters.category && filters.category !== "All" ? filters.category : undefined;
  return fetchAll<Course>(
    `/courses/${query(locale, {
      category,
      featured: filters.featured ? "true" : undefined,
    })}`
  );
}

/** One course with all of its lessons. */
export async function getCourse(slug: string, locale?: Locale): Promise<CourseDetail> {
  return fetchApi<CourseDetail>(`/courses/${slug}/${query(locale)}`);
}

// ── Stats & view counting ─────────────────────────────────

/** Real totals for the counters on the site — never derive these from a
 *  paginated list, which under-reports past PAGE_SIZE rows. */
export async function getSiteStats(): Promise<SiteStats> {
  return fetchApi<SiteStats>("/stats/");
}

/** Records one view. The API counts each visitor once, so calling this on
 *  every mount is safe — a repeat comes back with counted:false. */
export async function registerPostView(slug: string): Promise<ViewResponse> {
  return fetchApi<ViewResponse>(`/blog/${slug}/view/`, { method: "POST" });
}

/** Records one lesson view; repeats are ignored just like for posts. */
export async function registerLectureView(id: string | number): Promise<ViewResponse> {
  return fetchApi<ViewResponse>(`/lectures/${id}/view/`, { method: "POST" });
}

// ── About ─────────────────────────────────────────────────

/** Bio, social links, experiences and skills. */
export async function getAbout(locale?: Locale): Promise<About> {
  return fetchApi<About>(`/about/${query(locale)}`);
}

// ── Coffee ────────────────────────────────────────────────

/** Submits a meeting request. */
export async function createCoffeeRequest(
  payload: CoffeeRequestPayload,
  locale?: Locale
): Promise<CoffeeRequestResponse> {
  return fetchApi<CoffeeRequestResponse>(`/coffee-requests/${query(locale)}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
