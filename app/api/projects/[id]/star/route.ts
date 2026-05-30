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

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { starred } = await req.json();
  const users = await getUsers();
  const user = users[session.user.email];
  const projectIndex = user?.projects?.findIndex((p: any) => p.id === params.id);
  if (projectIndex === -1) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  user.projects[projectIndex].starred = starred;
  await saveUsers(users);
  return NextResponse.json({ success: true });
}