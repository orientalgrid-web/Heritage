import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const usersFilePath = path.join(process.cwd(), 'users.json');

async function getUsers() {
  try {
    const data = await fs.readFile(usersFilePath, 'utf-8');
    return JSON.parse(data);
  } catch {
    return {};
  }
}

async function saveUsers(users: any) {
  await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2));
}

export async function POST(req: Request) {
  const { email, password, name } = await req.json();
  if (!email || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  const users = await getUsers();
  if (users[email]) return NextResponse.json({ error: 'User exists' }, { status: 400 });
  users[email] = { password, name: name || email.split('@')[0], plan: 'Free', credits: 25, workspaces: ['Personal'], projects: [] };
  await saveUsers(users);
  return NextResponse.json({ success: true });
}