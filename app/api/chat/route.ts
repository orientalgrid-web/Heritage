import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const userMessage = messages[messages.length - 1]?.content || '';

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-v4-pro',
        messages: [
          {
            role: 'system',
            content: 'You are a React component generator. Output ONLY a valid React component using Tailwind CSS. No extra text. The component must be a function named App.'
          },
          {
            role: 'user',
            content: userMessage
          }
        ],
        temperature: 0.7,
        max_tokens: 2048,
      }),
    });

    const data = await response.json();
    let reactCode = data.choices[0]?.message?.content || '';
    reactCode = reactCode.replace(/```(?:jsx?|tsx?|react)?\n?/g, '').replace(/```/g, '');
    reactCode = reactCode.trim();

    if (!reactCode.includes('function App') && !reactCode.includes('const App')) {
      reactCode = `function App() { return <div className="p-4 text-center">Could not generate component. Try a simpler prompt.</div>; }`;
    }

    return NextResponse.json({ react: reactCode, api: '// API', sql: '-- SQL' });
  } catch (error) {
    console.error('DeepSeek error:', error);
    return NextResponse.json({
      react: `function App() { return <div className="p-4 text-red-500">Error: ${error.message}</div>; }`,
      api: '// Error',
      sql: '-- Error',
    });
  }
}