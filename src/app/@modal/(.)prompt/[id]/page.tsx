import ModalClient from './ModalClient';

async function fetchPrompt(id: string) {
    const localPort = process.env.PORT || 3002;
    const baseUrl = `http://127.0.0.1:${localPort}`;

    try {
        const res = await fetch(`${baseUrl}/api/prompts/${id}`, { cache: 'no-store' });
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
