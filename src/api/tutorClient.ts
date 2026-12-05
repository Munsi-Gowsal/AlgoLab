import type { TutorRequest, TutorResponse } from '../../shared/types.js';

export async function postTutorRequest(
  payload: TutorRequest,
): Promise<TutorResponse> {
  try {
    const response = await fetch('/api/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = (await response.json()) as TutorResponse;
    return data;
  } catch {
    return {
      ok: false,
      code: 'AI_UNAVAILABLE',
      message: 'AI tutor temporarily unavailable. Please try again.',
    };
  }
}
