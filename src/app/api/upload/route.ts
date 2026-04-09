import { NextRequest, NextResponse } from 'next/server';

/**
 * API route for file upload and content submission
 * Accepts multipart/form-data with file and metadata
 * Stores file temporarily and creates pending moderation entry
 */
export async function POST(req: NextRequest) {
  try {
    // Check authentication via cookie
    const authRes = await fetch(`${process.env.BACKEND_URL || 'http://localhost:8000'}/api/auth/me`, {
      headers: {
        'Cookie': req.headers.get('cookie') || '',
      },
    });

    if (!authRes.ok) {
      return NextResponse.json(
        { detail: 'Требуется авторизация' },
        { status: 401 }
      );
    }

    await authRes.json();

    // Parse form data
    const formData = await req.formData();
    const title = formData.get('title') as string;
    const promptText = formData.get('prompt_text') as string;
    const category = formData.get('category') as string;
    const mediaType = formData.get('media_type') as 'text' | 'image' | 'video';
    const aiModel = formData.get('ai_model') as string;
    const file = formData.get('file') as File | null;
    const resultExample = formData.get('result_example') as string | null;
    const resultImageUrl = formData.get('result_image_url') as string | null;

    // Validation
    if (!title || title.trim().length < 5) {
      return NextResponse.json(
        { detail: 'Название должно содержать минимум 5 символов' },
        { status: 400 }
      );
    }

    if (!promptText || promptText.trim().length < 20) {
      return NextResponse.json(
        { detail: 'Текст промпта слишком короткий (минимум 20 символов)' },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        { detail: 'Выберите категорию' },
        { status: 400 }
      );
    }

    // For image/video - require file and AI model
    if (mediaType !== 'text') {
      if (!aiModel) {
        return NextResponse.json(
          { detail: 'Укажите нейросеть' },
          { status: 400 }
        );
      }
      if (!file) {
        return NextResponse.json(
          { detail: 'Загрузите файл' },
          { status: 400 }
        );
      }

      // Validate file size (aligned with API max_file_size, 50MB)
      const maxBytes = 50 * 1024 * 1024;
      if (file.size > maxBytes) {
        return NextResponse.json(
          { detail: 'Файл слишком большой (максимум 50MB)' },
          { status: 400 }
        );
      }

      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'];
      if (!validTypes.includes(file.type)) {
        return NextResponse.json(
          { detail: 'Неподдерживаемый формат файла' },
          { status: 400 }
        );
      }
    }

    // Create backend form data
    const backendFormData = new FormData();
    backendFormData.append('title', title.trim());
    backendFormData.append('prompt_text', promptText.trim());
    backendFormData.append('category', category);
    backendFormData.append('media_type', mediaType);
    backendFormData.append('ai_model', aiModel || '');
    if (resultExample?.trim()) {
      backendFormData.append('result_example', resultExample.trim());
    }
    if (resultImageUrl?.trim()) {
      backendFormData.append('result_image_url', resultImageUrl.trim());
    }

    if (file) {
      backendFormData.append('file', file);
    }

    // Send to backend
    const backendRes = await fetch(
      `${process.env.BACKEND_URL || 'http://localhost:8000'}/api/prompts/upload`,
      {
        method: 'POST',
        headers: {
          'Cookie': req.headers.get('cookie') || '',
        },
        body: backendFormData,
      }
    );

    if (!backendRes.ok) {
      const errorData = await backendRes.json().catch(() => ({}));
      return NextResponse.json(
        { detail: errorData.detail || 'Ошибка при сохранении' },
        { status: backendRes.status }
      );
    }

    const result = (await backendRes.json()) as {
      prompt?: { id?: string };
    };

    return NextResponse.json({
      success: true,
      message: 'Контент отправлен на модерацию',
      id: result.prompt?.id,
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { detail: 'Внутренняя ошибка сервера' },
      { status: 500 }
    );
  }
}

// Increase body size limit for file uploads
export const config = {
  api: {
    bodyParser: false,
  },
};
