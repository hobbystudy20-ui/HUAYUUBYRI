import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const ADMIN_EMAIL = 'hobbystudy20@gmail.com';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Koneksi Firebase terputus atau konfigurasi belum siap.');
      return false;
    }
    return true;
  }
}

export function isAdminAccount(email?: string | null, emailVerified?: boolean | null): boolean {
  return Boolean(email && emailVerified && email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

export function formatAuthErrorMessage(err: unknown): { code: string; message: string } {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const rawMessage = err instanceof Error ? err.message : String(err || '');

  switch (code) {
    case 'auth/popup-blocked':
      return {
        code,
        message:
          'Pop-up login Google diblokir oleh browser/pratinjau. Klik "Buka di Tab Baru" atau izinkan pop-up pada browser Anda.',
      };
    case 'auth/popup-closed-by-user':
      return {
        code,
        message:
          'Jendela login Google ditutup sebelum selesai. Silakan klik tombol masuk lagi dan pilih akun admin.',
      };
    case 'auth/cancelled-popup-request':
      return {
        code,
        message:
          'Permintaan login sebelumnya dibatalkan. Tunggu sebentar lalu klik tombol masuk satu kali saja.',
      };
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      return {
        code,
        message: `Domain "${host}" belum terdaftar di Authorized Domains Firebase Authentication (${code}).`,
      };
    }
    case 'auth/operation-not-supported-in-this-environment':
    case 'auth/web-storage-unsupported':
      return {
        code,
        message:
          'Lingkungan pratinjau/iframe membatasi penyimpanan pop-up login Google. Silakan buka halaman ini di Tab Baru untuk login.',
      };
    case 'auth/network-request-failed':
      return {
        code,
        message: 'Koneksi internet bermasalah saat menghubungi Google Login. Coba lagi beberapa saat.',
      };
    default:
      return {
        code: code || 'auth/unknown',
        message: `Gagal masuk dengan Google (${code || rawMessage || 'kesalahan tidak diketahui'}). Coba buka di Tab Baru jika menggunakan pratinjau.`,
      };
  }
}
