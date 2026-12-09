import type { ResumeData, SavedResume } from './types';

const DB_NAME = 'quickresume-db';
const STORE = 'resumes';
const KEY = 'quickresume-drafts';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function listResumes(): Promise<SavedResume[]> {
  try {
    if (!('indexedDB' in window)) throw new Error('IndexedDB unavailable');
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
      request.onsuccess = () => resolve((request.result as SavedResume[]).sort((a, b) => b.updatedAt - a.updatedAt));
      request.onerror = () => reject(request.error);
    });
  } catch {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]') as SavedResume[]; } catch { return []; }
  }
}

export async function saveResume(data: ResumeData): Promise<void> {
  const record: SavedResume = { id: data.id, title: data.title || data.fullName || 'Untitled', updatedAt: Date.now(), data };
  try {
    if (!('indexedDB' in window)) throw new Error('IndexedDB unavailable');
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const items = await listResumes();
    localStorage.setItem(KEY, JSON.stringify([record, ...items.filter(item => item.id !== data.id)]));
  }
}

export async function deleteResume(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const items = await listResumes();
    localStorage.setItem(KEY, JSON.stringify(items.filter(item => item.id !== id)));
  }
}