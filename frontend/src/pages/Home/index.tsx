import { Link } from 'react-router';
import { Button } from '@/components/common/Button';
import { PageHeader } from '@/components/layout/PageHeader';
import { NoScripts } from '@/components/script/NoScripts';
import { ScriptEmoji } from '@/components/script/ScriptEmoji';
import { PAGE_PATH } from '@/constants/paths';
import { useLogout } from '@/queries/authQueries';
import { useScripts } from '@/queries/scriptQueries';

const RECENT_COUNT = 3;

export const HomePage = () => {
  const { data: scripts } = useScripts();
  const { mutate: logout, isPending } = useLogout();

  return (
    <main className="mx-auto max-w-[880px] px-6 lg:px-0">
      <PageHeader title="홈">
        <Button variant="text" onClick={() => logout()} disabled={isPending}>
          로그아웃
        </Button>
      </PageHeader>
      {scripts?.length === 0 && <NoScripts />}
      {!!scripts?.length && (
        <section className="py-2">
          <h2 className="mb-2 text-[17px] font-bold">최근 지문</h2>
          <ul>
            {scripts.slice(0, RECENT_COUNT).map(({ id, title, emoji }) => (
              <li key={id}>
                <Link
                  to={PAGE_PATH.script.detail(id)}
                  className="flex min-h-11 items-center gap-2.5"
                >
                  <ScriptEmoji emoji={emoji} />
                  <span className="truncate">{title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
};
