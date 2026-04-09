import ModalClient from './ModalClient';

async function fetchPrompt(id: string) {
    const apiBase = process.env.BACKEND_URL || 'http://magikbook-api:8000';

    try {
        const res = await fetch(`${apiBase}/api/prompts/${id}`, {
            cache: 'no-store',
            next: { revalidate: 0 },
        });
        if (res.ok) {
            return await res.json();
        }
    } catch (err) {
        console.error('Failed to fetch prompt', err);
    }
    return null;
}

export default async function InterceptedPromptModal({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const item = await fetchPrompt(id);

    if (!item) {
        return null;
    }

    return <ModalClient item={item} />;
}
