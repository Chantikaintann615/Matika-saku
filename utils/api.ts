import { AppProgressState, DeveloperProfile, LessonContentOverride, QuizQuestion, StudentProfile } from '../types';

class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    credentials: 'same-origin',
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });
  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  let result: ({ error?: string } & T) | null = null;
  if (contentType.includes('application/json')) {
    try {
      result = (await response.json()) as { error?: string } & T;
    } catch {
      result = null;
    }
  }

  if (!response.ok) {
    const message = result?.error || (
      response.status === 502 || response.status === 503 || response.status === 504
        ? 'Backend tidak merespons. Pastikan server API berjalan di port 3001, lalu muat ulang halaman.'
        : `Permintaan ke server gagal (HTTP ${response.status}).`
    );
    throw new ApiError(message, response.status);
  }
  if (!result) {
    throw new ApiError('Backend mengirim respons kosong atau bukan JSON. Periksa server API lalu coba lagi.', response.status);
  }
  return result;
}

export async function getCurrentUser(): Promise<StudentProfile | null> {
  try {
    const result = await request<{ user: StudentProfile | null }>('/api/auth/me');
    return result.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function login(identifier: string, password: string): Promise<StudentProfile> {
  const result = await request<{ user: StudentProfile }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  });
  return result.user;
}

export async function logout(): Promise<void> {
  await request<void>('/api/auth/logout', { method: 'POST' });
}

export async function getStudents(): Promise<StudentProfile[]> {
  const result = await request<{ students: StudentProfile[] }>('/api/admin/students');
  return result.students;
}

export async function getLessonContentOverrides(): Promise<Record<string, LessonContentOverride>> {
  const result = await request<{ overrides: Record<string, LessonContentOverride> }>('/api/lesson-content');
  return result.overrides;
}

export async function getCustomQuizQuestions(): Promise<QuizQuestion[]> {
  const result = await request<{ questions: QuizQuestion[] }>('/api/quiz-questions');
  return result.questions;
}

export async function getAdminQuizQuestions(): Promise<QuizQuestion[]> {
  const result = await request<{ questions: QuizQuestion[] }>('/api/admin/quiz-questions');
  return result.questions;
}

export async function saveAdminQuizQuestions(questions: QuizQuestion[]): Promise<QuizQuestion[]> {
  const result = await request<{ questions: QuizQuestion[] }>('/api/admin/quiz-questions', {
    method: 'POST',
    body: JSON.stringify({ questions }),
  });
  return result.questions;
}

export async function deleteAdminQuizQuestion(id: string): Promise<void> {
  await request<void>(`/api/admin/quiz-questions/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export async function saveLessonContentOverride(lessonId: string, content: LessonContentOverride): Promise<void> {
  await request<{ content: LessonContentOverride }>(`/api/admin/lesson-content/${encodeURIComponent(lessonId)}`, {
    method: 'PUT',
    body: JSON.stringify({ content }),
  });
}

export async function deleteLessonContentOverride(lessonId: string): Promise<void> {
  await request<void>(`/api/admin/lesson-content/${encodeURIComponent(lessonId)}`, { method: 'DELETE' });
}

export async function getStudentProgresses(): Promise<Record<string, AppProgressState>> {
  const result = await request<{ progressByStudentId: Record<string, AppProgressState> }>(
    '/api/admin/student-progress'
  );
  return result.progressByStudentId;
}

export interface LessonAudioInfo {
  lessonId: string;
  mimeType: string;
  originalName: string;
  updatedAt: string;
  sizeBytes: number;
}

export async function getLessonAudios(): Promise<LessonAudioInfo[]> {
  const result = await request<{ audios: LessonAudioInfo[] }>('/api/admin/lesson-audio');
  return result.audios;
}

export async function uploadLessonAudio(lessonId: string, file: File): Promise<void> {
  const mimeType = file.type || 'audio/mpeg';
  const response = await fetch(`/api/admin/lesson-audio/${encodeURIComponent(lessonId)}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: {
      'Content-Type': mimeType,
      'X-Audio-Filename': encodeURIComponent(file.name),
    },
    body: file,
  });
  if (!response.ok) {
    let message = 'Audio belum berhasil diunggah.';
    try {
      const result = (await response.json()) as { error?: string };
      message = result.error || message;
    } catch {
      // Keep the default upload message when the server returns no JSON body.
    }
    throw new ApiError(message, response.status);
  }
}

export async function deleteLessonAudio(lessonId: string): Promise<void> {
  await request<void>(`/api/admin/lesson-audio/${encodeURIComponent(lessonId)}`, { method: 'DELETE' });
}

export interface LessonVideoInfo {
  lessonId: string;
  mimeType: string;
  originalName: string;
  updatedAt: string;
  sizeBytes: number;
}

export async function getLessonVideos(): Promise<LessonVideoInfo[]> {
  const result = await request<{ videos: LessonVideoInfo[] }>('/api/admin/lesson-video');
  return result.videos;
}

export async function uploadLessonVideo(lessonId: string, file: File): Promise<void> {
  const response = await fetch(`/api/admin/lesson-video/${encodeURIComponent(lessonId)}`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: {
      'Content-Type': file.type,
      'X-Video-Filename': encodeURIComponent(file.name),
    },
    body: file,
  });
  if (!response.ok) {
    let message = 'Video belum berhasil diunggah.';
    try {
      const result = (await response.json()) as { error?: string };
      message = result.error || message;
    } catch {
      // Keep the default upload message when the server returns no JSON body.
    }
    throw new ApiError(message, response.status);
  }
}

export async function deleteLessonVideo(lessonId: string): Promise<void> {
  await request<void>(`/api/admin/lesson-video/${encodeURIComponent(lessonId)}`, { method: 'DELETE' });
}

export async function hasLessonVideo(lessonId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}/video`, {
      method: 'HEAD',
      credentials: 'same-origin',
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function hasLessonAudio(lessonId: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/lessons/${encodeURIComponent(lessonId)}/audio`, {
      method: 'HEAD',
      credentials: 'same-origin',
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function createStudent(input: {
  name: string;
  email: string;
  kelas: string;
  password: string;
}): Promise<StudentProfile> {
  const result = await request<{ student: StudentProfile }>('/api/admin/students', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return result.student;
}

export interface BulkStudentCredential extends StudentProfile {
  password: string;
}

export async function createStudentsBulk(count: number): Promise<BulkStudentCredential[]> {
  const result = await request<{ count: number; accounts: BulkStudentCredential[] }>('/api/admin/students/bulk', {
    method: 'POST',
    body: JSON.stringify({ count }),
  });
  return result.accounts;
}

export async function deleteStudent(id: string): Promise<void> {
  await request<void>(`/api/admin/students/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function resetStudentPassword(id: string, password: string): Promise<void> {
  await request<void>(`/api/admin/students/${encodeURIComponent(id)}/password`, {
    method: 'PUT',
    body: JSON.stringify({ password }),
  });
}

export async function changeOwnPassword(currentPassword: string, newPassword: string): Promise<void> {
  await request<void>('/api/account/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function updateOwnProfile(input: {
  name: string;
  kelas: string;
}): Promise<StudentProfile> {
  const result = await request<{ user: StudentProfile }>('/api/account/profile', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return result.user;
}

export async function getOwnProgress(): Promise<AppProgressState | null> {
  const result = await request<{ progress: AppProgressState | null }>('/api/account/progress');
  return result.progress;
}

let progressSaveQueue: Promise<void> = Promise.resolve();

export async function saveOwnProgress(progress: AppProgressState): Promise<void> {
  const save = progressSaveQueue.then(() =>
    request<void>('/api/account/progress', {
      method: 'PUT',
      body: JSON.stringify({ progress }),
    })
  );
  progressSaveQueue = save.catch(() => undefined);
  await save;
}

export async function getDeveloperProfile(): Promise<DeveloperProfile> {
  const result = await request<{ profile: DeveloperProfile }>('/api/developer-profile');
  return result.profile;
}

export async function saveDeveloperProfile(profile: DeveloperProfile): Promise<DeveloperProfile> {
  const result = await request<{ profile: DeveloperProfile }>('/api/admin/developer-profile', {
    method: 'PUT',
    body: JSON.stringify({ profile }),
  });
  return result.profile;
}

export { ApiError };
