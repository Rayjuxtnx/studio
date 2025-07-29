
import { createServiceRoleClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const { userId } = await request.json();

  if (!userId) {
    return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
  }

  const supabaseAdmin = createServiceRoleClient();

  // First, delete from the auth schema
  const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (authError) {
    // If the user is already deleted from auth but not public, this might error.
    // We can choose to log it but continue, to ensure the public profile is deleted.
    console.warn(`Could not delete user from auth (might already be deleted): ${authError.message}`);
  }

  // Then, delete from the public users table
  const { error: dbError } = await supabaseAdmin
    .from('users')
    .delete()
    .eq('id', userId);

  if (dbError) {
    return NextResponse.json({ error: `Database Error: ${dbError.message}` }, { status: 500 });
  }

  return NextResponse.json({ message: 'User deleted successfully' });
}
