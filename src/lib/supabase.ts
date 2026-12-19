import {createClient, SupabaseClient} from '@supabase/supabase-js';
import {SEED_EMPLOYEES, SEED_REVIEWS} from './seedData';
import {Employee, Review} from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project') &&
    !supabaseAnonKey.includes('your-anon-key'),
);

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}

const LOCAL_REVIEWS_KEY = 'crystal_people_local_reviews_v1';

function readLocalReviews(): Review[] {
  if (typeof window === 'undefined') return SEED_REVIEWS;
  const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY);
  if (!raw) {
    window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(SEED_REVIEWS));
    return SEED_REVIEWS;
  }
  try {
    return JSON.parse(raw) as Review[];
  } catch {
    return SEED_REVIEWS;
  }
}

function writeLocalReviews(reviews: Review[]) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify(reviews));
  }
}

export async function fetchEmployees(): Promise<Employee[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return SEED_EMPLOYEES;

  const {data, error} = await supabase
    .from('employees')
    .select('*')
    .order('id', {ascending: true});

  if (error) throw new Error(error.message);
  return (data ?? []) as Employee[];
}

export async function fetchReviews(employeeId?: string): Promise<Review[]> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const all = readLocalReviews();
    const filtered = employeeId
      ? all.filter(r => r.employee_id === employeeId)
      : all;
    return [...filtered].sort((a, b) =>
      b.review_month.localeCompare(a.review_month),
    );
  }

  let query = supabase
    .from('reviews')
    .select('*')
    .order('review_month', {ascending: false})
    .order('created_at', {ascending: false});

  if (employeeId) {
    query = query.eq('employee_id', employeeId);
  }

  const {data, error} = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Review[];
}

export interface UpsertReviewInput {
  employee_id: string;
  manager_id: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
}

export async function upsertReview(input: UpsertReviewInput): Promise<Review> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const all = readLocalReviews();
    const idx = all.findIndex(
      r =>
        r.employee_id === input.employee_id &&
        r.review_month === input.review_month,
    );
    const record: Review = {
      id: idx >= 0 ? all[idx].id : `local-${Date.now()}`,
      ...input,
      created_at: new Date().toISOString(),
    };
    if (idx >= 0) {
      all[idx] = record;
    } else {
      all.unshift(record);
    }
    writeLocalReviews(all);
    return record;
  }

  const {data, error} = await supabase
    .from('reviews')
    .upsert(input, {onConflict: 'employee_id,review_month'})
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as Review;
}
