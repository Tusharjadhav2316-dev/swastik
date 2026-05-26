"use client";

const DB_NAME = "swastik_offline_db";
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function getDB(): Promise<IDBDatabase> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB is not available on server-side."));
  }

  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("cached_responses")) {
        db.createObjectStore("cached_responses", { keyPath: "hash" });
      }
      if (!db.objectStoreNames.contains("offline_notes")) {
        db.createObjectStore("offline_notes", { keyPath: "id", autoIncrement: true });
      }
    };

    request.onsuccess = (event: any) => {
      resolve(event.target.result);
    };

    request.onerror = (event: any) => {
      reject(event.target.error);
    };
  });

  return dbPromise;
}

export async function saveResponse(hash: string, text: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction("cached_responses", "readwrite");
      const store = tx.objectStore("cached_responses");
      const req = store.put({ hash, text, updatedAt: new Date().toISOString() });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (error) {
    console.warn("[Offline Store] Failed to save response:", error);
  }
}

export async function getResponse(hash: string): Promise<string | null> {
  try {
    const db = await getDB();
    return new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction("cached_responses", "readonly");
      const store = tx.objectStore("cached_responses");
      const req = store.get(hash);
      req.onsuccess = () => {
        resolve(req.result ? req.result.text : null);
      };
      req.onerror = () => reject(req.error);
    });
  } catch (error) {
    console.warn("[Offline Store] Failed to get response:", error);
    return null;
  }
}

export async function saveNote(content: string): Promise<void> {
  try {
    const db = await getDB();
    return new Promise<void>((resolve, reject) => {
      const tx = db.transaction("offline_notes", "readwrite");
      const store = tx.objectStore("offline_notes");
      const req = store.add({ content, createdAt: new Date().toISOString() });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (error) {
    console.warn("[Offline Store] Failed to save note:", error);
  }
}
