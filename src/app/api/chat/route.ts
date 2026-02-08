import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { message } = await req.json();

        // Mock response for now
        // In Phase 2/3 we will connect to OpenAI here
        const mockReplies = [
            "I am listening. Go on.",
            "That is fascinating. Tell me more.",
            "I am a 3D avatar living in your browser.",
            "Hello! How can I help you today?",
        ];

        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const reply = mockReplies[Math.floor(Math.random() * mockReplies.length)];

        return NextResponse.json({ reply: `You said: "${message}". ${reply}` });
    } catch (error) {
        return NextResponse.json({ error: "Failed to process message" }, { status: 500 });
    }
}
