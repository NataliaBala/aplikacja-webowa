import { expect, afterEach, vi, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DatabaseService } from '../services/DatabaseService';

// Mock IndexedDB for testing using fake-indexeddb
import FDBFactory from 'fake-indexeddb/lib/FDBFactory';
import FDBDatabase from 'fake-indexeddb/lib/FDBDatabase';
import FDBObjectStore from 'fake-indexeddb/lib/FDBObjectStore';
import FDBIndex from 'fake-indexeddb/lib/FDBIndex';
import FDBCursor from 'fake-indexeddb/lib/FDBCursor';
import FDBCursorWithValue from 'fake-indexeddb/lib/FDBCursorWithValue';
import FDBKeyRange from 'fake-indexeddb/lib/FDBKeyRange';
import FDBRequest from 'fake-indexeddb/lib/FDBRequest';
import FDBOpenDBRequest from 'fake-indexeddb/lib/FDBOpenDBRequest';
import FDBVersionChangeEvent from 'fake-indexeddb/lib/FDBVersionChangeEvent';
import FDBTransaction from 'fake-indexeddb/lib/FDBTransaction';

// Apply fake-indexeddb to global scope
Object.assign(globalThis, {
  indexedDB: new FDBFactory(),
  IDBCursor: FDBCursor,
  IDBCursorWithValue: FDBCursorWithValue,
  IDBDatabase: FDBDatabase,
  IDBFactory: FDBFactory,
  IDBIndex: FDBIndex,
  IDBKeyRange: FDBKeyRange,
  IDBObjectStore: FDBObjectStore,
  IDBOpenDBRequest: FDBOpenDBRequest,
  IDBRequest: FDBRequest,
  IDBTransaction: FDBTransaction,
  IDBVersionChangeEvent: FDBVersionChangeEvent,
});

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Initialize database before each test
beforeEach(async () => {
  try {
    await DatabaseService.init();
  } catch (error) {
    console.log('Database initialization note:', error);
  }
});