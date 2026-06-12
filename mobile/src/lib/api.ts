import { API_URL } from '../constants';
import { useStore } from './store';

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = useStore.getState().token;
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Bir hata oluştu' }));
    throw new Error(err.detail ?? 'Bir hata oluştu');
  }
  return res.json();
}

export const api = {
  auth: {
    register: (data: { email: string; password: string; name: string }) =>
      request<{ access_token: string; user: any }>('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    login: (data: { email: string; password: string }) =>
      request<{ access_token: string; user: any }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    me: () => request<any>('/api/v1/auth/me'),
  },

  books: {
    list: () => request<any[]>('/api/v1/books'),
    create: (data: { title: string; writing_type: string }) =>
      request<any>('/api/v1/books', { method: 'POST', body: JSON.stringify(data) }),
    get: (id: string) => request<any>(`/api/v1/books/${id}`),
  },

  nova: {
    chat: (bookId: string, message: string, audioBase64?: string) =>
      request<{ reply: string; page_added: boolean; page_preview?: string }>(
        `/api/v1/nova/chat`,
        {
          method: 'POST',
          body: JSON.stringify({ book_id: bookId, message, audio_base64: audioBase64 }),
        },
      ),
    history: (bookId: string) =>
      request<any[]>(`/api/v1/nova/history/${bookId}`),
    dailyTask: (bookId: string) =>
      request<{ task: string }>(`/api/v1/nova/daily-task/${bookId}`),
  },

  pages: {
    list: (bookId: string) => request<any[]>(`/api/v1/pages/${bookId}`),
  },

  subscription: {
    status: () => request<{ is_pro: boolean; page_count: number }>('/api/v1/subscription/status'),
    activate: (receiptData: string) =>
      request<{ is_pro: boolean }>('/api/v1/subscription/activate', {
        method: 'POST',
        body: JSON.stringify({ receipt_data: receiptData }),
      }),
  },
};
