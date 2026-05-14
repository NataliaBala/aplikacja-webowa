import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config';

// Generic storage interface
export interface IStorage<T extends { id: string }> {
  getAll(): Promise<T[]>;
  create(input: Omit<T, 'id'>): Promise<T>;
  update(id: string, patch: Partial<Omit<T, 'id'>>): Promise<T | undefined>;
  remove(id: string): Promise<boolean>;
  clear(): Promise<void>;
}

// Singleton Supabase instance
let supabaseInstance: SupabaseClient | null = null;

function getSupabaseInstance(): SupabaseClient {
  if (!supabaseInstance) {
    supabaseInstance = createClient(config.supabase.url, config.supabase.anonKey);
  }
  return supabaseInstance;
}

// Factory to get storage based on config
export function getStorage<T extends { id: string }>(entityName: string): IStorage<T> {
  if (config.storageType === 'database') {
    return new DatabaseStorage<T>(entityName);
  } else {
    return new LocalStorageStorage<T>(entityName);
  }
}

// LocalStorage implementation
class LocalStorageStorage<T extends { id: string }> implements IStorage<T> {
  private key: string;

  constructor(entityName: string) {
    this.key = `${entityName}`;
  }

  async getAll(): Promise<T[]> {
    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : [];
  }

  async create(input: Omit<T, 'id'>): Promise<T> {
    const items = await this.getAll();
    const newItem = { ...input, id: crypto.randomUUID() } as T;
    items.push(newItem);
    localStorage.setItem(this.key, JSON.stringify(items));
    return newItem;
  }

  async update(id: string, patch: Partial<Omit<T, 'id'>>): Promise<T | undefined> {
    const items = await this.getAll();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) return undefined;
    const updated = { ...items[index], ...patch };
    items[index] = updated;
    localStorage.setItem(this.key, JSON.stringify(items));
    return updated;
  }

  async remove(id: string): Promise<boolean> {
    const items = await this.getAll();
    const filtered = items.filter(item => item.id !== id);
    if (filtered.length === items.length) return false;
    localStorage.setItem(this.key, JSON.stringify(filtered));
    return true;
  }

  async clear(): Promise<void> {
    localStorage.removeItem(this.key);
  }
}

// Database implementation using Supabase
class DatabaseStorage<T extends { id: string }> implements IStorage<T> {
  private table: string;

  constructor(entityName: string) {
    this.table = entityName;
  }

  async getAll(): Promise<T[]> {
    const supabase = getSupabaseInstance();
    const { data, error } = await supabase.from(this.table).select('*');
    if (error) {
      console.error(`Error fetching ${this.table}:`, error);
      throw error;
    }
    return data as T[];
  }

  async create(input: Omit<T, 'id'>): Promise<T> {
    const supabase = getSupabaseInstance();
    const newItem = { ...input, id: crypto.randomUUID() } as T;
    const { data, error } = await supabase.from(this.table).insert(newItem).select().single();
    if (error) {
      console.error(`Error creating in ${this.table}:`, error);
      throw error;
    }
    return data as T;
  }

  async update(id: string, patch: Partial<Omit<T, 'id'>>): Promise<T | undefined> {
    const supabase = getSupabaseInstance();
    const { data, error } = await supabase.from(this.table).update(patch as any).eq('id', id).select().single();
    if (error) {
      console.error(`Error updating in ${this.table}:`, error);
      throw error;
    }
    return data as T;
  }

  async remove(id: string): Promise<boolean> {
    const supabase = getSupabaseInstance();
    const { error } = await supabase.from(this.table).delete().eq('id', id);
    return !error;
  }

  async clear(): Promise<void> {
    const supabase = getSupabaseInstance();
    const { error } = await supabase.from(this.table).delete().neq('id', ''); // Delete all
    if (error) throw error;
  }
}