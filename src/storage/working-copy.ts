import type { FinanceState } from '@/domain/types';

const DATABASE_NAME = 'cycle12-finance-web';
const DATABASE_VERSION = 1;
const STORE_NAME = 'working-copy';
const RECORD_ID = 'current';

export type WorkingCopy = {
  lastExportedAt?: string;
  state: FinanceState;
  updatedAt: string;
};

export async function loadWorkingCopy(): Promise<WorkingCopy | null> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, 'readonly');
  const record = await request<unknown>(
    transaction.objectStore(STORE_NAME).get(RECORD_ID),
  );

  if (!isWorkingCopy(record)) return null;

  const { id: _id, ...workingCopy } = record as WorkingCopy & { id: string };
  return workingCopy;
}

export async function saveWorkingCopy(workingCopy: WorkingCopy): Promise<void> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, 'readwrite');
  transaction.objectStore(STORE_NAME).put({ ...workingCopy, id: RECORD_ID });

  await transactionComplete(transaction);
}

export async function clearWorkingCopy(): Promise<void> {
  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, 'readwrite');
  transaction.objectStore(STORE_NAME).delete(RECORD_ID);

  await transactionComplete(transaction);
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const openRequest = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    openRequest.onerror = () => reject(openRequest.error);
    openRequest.onsuccess = () => resolve(openRequest.result);
    openRequest.onupgradeneeded = () => {
      if (!openRequest.result.objectStoreNames.contains(STORE_NAME)) {
        openRequest.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

function request<T>(indexedRequest: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    indexedRequest.onerror = () => reject(indexedRequest.error);
    indexedRequest.onsuccess = () => resolve(indexedRequest.result);
  });
}

function transactionComplete(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
    transaction.oncomplete = () => resolve();
  });
}

function isWorkingCopy(value: unknown): value is WorkingCopy {
  if (!value || typeof value !== 'object') return false;

  const record = value as Record<string, unknown>;
  return (
    typeof record.updatedAt === 'string' &&
    record.state !== null &&
    typeof record.state === 'object'
  );
}
