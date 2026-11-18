import { apiRequest } from './client';

export interface Course {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export async function getCourses(): Promise<Course[]> {
  return apiRequest<Course[]>('/courses');
}

export async function createCourse(
  name: string,
  description?: string,
): Promise<Course> {
  return apiRequest<Course>('/courses', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  });
}

export async function updateCourse(
  id: number,
  name: string,
  description?: string,
): Promise<Course> {
  return apiRequest<Course>(`/courses/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ name, description }),
  });
}

export async function deleteCourse(id: number): Promise<void> {
  await apiRequest<{ message: string }>(`/courses/${id}`, {
    method: 'DELETE',
  });
}