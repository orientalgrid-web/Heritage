import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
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

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const users = await getUsers();
  const user = users[session.user.email];
  return NextResponse.json({ projects: user?.projects || [] });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { name, description } = await req.json();
  if (!name) {
    return NextResponse.json({ error: 'Project name required' }, { status: 400 });
  }
  const users = await getUsers();
  const user = users[session.user.email];
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  if (!user.projects) user.projects = [];
  const newProject = {
    id: Date.now().toString(),
    name,
    description: description || '',
    react: '// No React code yet',
    api: '// No API route yet',
    sql: '-- No SQL schema yet',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  user.projects.push(newProject);
  await saveUsers(users);
  return NextResponse.json({ project: newProject });
}