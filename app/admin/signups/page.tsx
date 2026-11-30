import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCurrentAuthenticatedUser } from '@/lib/currentUser';
import { isAppOwner } from '@/lib/appOwner';
import { supabaseServer } from '@/lib/supabaseServer';
import styles from '../feedback/feedback.module.css';
import directory from './signups.module.css';
import GrantProButton from './GrantProButton';
import { formatGrantDate } from '@/lib/promotionalGrants';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 25;
const MAX_SEARCH_LENGTH = 120;

async function searchSignups(query: string, page: number) {
  const url = new URL('/auth/v1/admin/users', process.env.NEXT_PUBLIC_SUPABASE_URL!);
  url.search = new URLSearchParams({ filter: query, page: String(page), per_page: String(PAGE_SIZE) }).toString();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const response = await fetch(url, {
    cache: 'no-store',
    redirect: 'error',
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!response.ok) throw new Error('Signup search failed.');
  return await response.json() as { users: Array<{ id: string; email?: string; created_at: string }> };
}

export default async function AdminSignupsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const owner = await getCurrentAuthenticatedUser();
  if (!isAppOwner(owner)) {
    notFound();
  }

  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q.trim().slice(0, MAX_SEARCH_LENGTH) : '';
  const requestedPage = Number(params.page ?? 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const { data, error } = query
    ? await searchSignups(query, page).then(data => ({ data, error: null })).catch(() => ({
        data: { users: [] },
        error: true,
      }))
    : await supabaseServer.auth.admin.listUsers({ page, perPage: PAGE_SIZE });
  const users = data.users;
  const workspaces = users.length
    ? await supabaseServer
        .from('accounts')
        .select('id, name, plan, created_by_user_id, stripe_subscription_id')
        .in('created_by_user_id', users.map(user => user.id))
        .order('name')
    : { data: [], error: null };
  // Grants load separately so the directory still works if this lookup fails;
  // the grant button only shows when the lookup succeeded.
  const workspaceIds = workspaces.data?.map(workspace => workspace.id) ?? [];
  const grants = workspaceIds.length
    ? await supabaseServer
        .from('promotional_grants')
        .select('account_id, expires_at, notified_at')
        .eq('status', 'active')
        .in('account_id', workspaceIds)
    : { data: [], error: null };
  const activeGrants = new Map((grants.data ?? []).map(grant => [
    grant.account_id as string,
    { expiresAt: grant.expires_at as string, notified: Boolean(grant.notified_at) },
  ]));

  function pageLink(targetPage: number) {
    const params = new URLSearchParams({ page: String(targetPage) });
    if (query) params.set('q', query);
    return `?${params}`;
  }

  return (
    <main className={styles.wrap}>
      <header className={styles.header}>
        <h1 className={styles.title}>Signups</h1>
        <Link href="/admin/feedback">Feedback</Link>
      </header>
      <form action="/admin/signups" className={styles.filters} autoComplete="off">
        <label htmlFor="signup-search">Search signups</label>
        <input id="signup-search" type="search" name="q" defaultValue={query} maxLength={MAX_SEARCH_LENGTH} />
        <button type="submit" className={styles.filterBtn}>Search</button>
        {query && <Link href="/admin/signups">Clear</Link>}
      </form>
      {error || workspaces.error ? (
        <p className={styles.error} role="alert">Could not load signups. Refresh to try again.</p>
      ) : (
        <>
          {users.length === 0 ? <p>No signups on this page.</p> : (
            <table className={directory.table} aria-label="Signups">
              <thead>
                <tr>
                  <th scope="col">Email</th>
                  <th scope="col">Signup date</th>
                  <th scope="col">Workspaces and plans</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => {
                  const ownedWorkspaces = workspaces.data?.filter(workspace => workspace.created_by_user_id === user.id) ?? [];
                  return (
                    <tr key={user.id}>
                      <th scope="row">{user.email ?? user.id}</th>
                      <td><time dateTime={user.created_at}>{user.created_at.slice(0, 10)}</time></td>
                      <td>
                        {ownedWorkspaces.length ? (
                          <ul className={directory.workspaces} role="list">
                            {ownedWorkspaces.map(workspace => (
                              <li key={workspace.id} className={directory.workspaceRow}>
                                <span className={directory.workspaceInfo}>
                                  {workspace.name} <span className={directory.plan}>{workspace.plan}</span>
                                </span>
                                {activeGrants.has(workspace.id) ? (
                                  <span className={directory.workspaceAction}>
                                    <span className={directory.grantNote}>
                                      Promo Pro until {formatGrantDate(activeGrants.get(workspace.id)!.expiresAt)}
                                    </span>
                                    {!activeGrants.get(workspace.id)!.notified && (
                                      <GrantProButton
                                        accountId={workspace.id}
                                        recipientUserId={user.id}
                                        workspaceName={workspace.name}
                                        resend
                                      />
                                    )}
                                  </span>
                                ) : !grants.error && workspace.plan === 'free' && !workspace.stripe_subscription_id ? (
                                  <span className={directory.workspaceAction}>
                                    <GrantProButton accountId={workspace.id} recipientUserId={user.id} workspaceName={workspace.name} />
                                  </span>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        ) : <span className={directory.empty}>No created workspace</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <nav aria-label="Signup pages" className={`${styles.filters} ${directory.pagination}`}>
            {page > 1 && <Link href={pageLink(page - 1)}>Previous</Link>}
            <span>Page {page}</span>
            {users.length === PAGE_SIZE && <Link href={pageLink(page + 1)}>Next</Link>}
          </nav>
        </>
      )}
    </main>
  );
}
