import { ChevronLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { Button } from '@/components/common/Button';
import { MoreButton } from '@/components/common/MoreButton';
import { NoScripts } from '@/components/script/NoScripts';
import { ScriptEmoji } from '@/components/script/ScriptEmoji';
import { PAGE_PATH } from '@/constants/paths';
import { useCardOptions } from '@/hooks/useCardOptions';
import { useGoBack } from '@/hooks/useGoBack';
import { useScripts } from '@/queries/scriptQueries';
import { toggleItem } from '@/utils/array';

/** 카드 고르기에서 "지문 고르기"를 골랐을 때 이어지는 화면. */
export const CardScriptsPage = () => {
  const { options, changeOptions } = useCardOptions();
  const { scriptIds } = options;
  const query = useScripts();
  const scripts = query.data;

  const goBack = useGoBack(PAGE_PATH.card.start);
  const navigate = useNavigate();
  const { search } = useLocation();

  if (!scripts) return null;

  return (
    <main className="mx-auto flex min-h-dvh max-w-[568px] flex-col px-6 lg:pt-7">
      <header className="-ml-[11px] flex h-14 shrink-0 items-center gap-1">
        <Button variant="icon" aria-label="뒤로" onClick={goBack}>
          <ChevronLeft className="size-[22px]" />
        </Button>
        <h1 className="text-lg font-bold">지문 고르기</h1>
      </header>

      {scripts.length === 0 ? (
        <NoScripts />
      ) : (
        <>
          <ul className="pt-2">
            {scripts.map(({ id, title, emoji, expressionCount }) => (
              <li key={id} className="border-t border-border">
                <label className="flex min-h-18 cursor-pointer items-center gap-3.5 has-disabled:cursor-default has-disabled:opacity-55">
                  <input
                    type="checkbox"
                    checked={scriptIds.includes(id)}
                    onChange={() =>
                      changeOptions({ scriptIds: toggleItem(scriptIds, id) })
                    }
                    disabled={expressionCount === 0}
                    className="size-5 shrink-0 accent-accent"
                  />
                  <ScriptEmoji emoji={emoji} className="text-[22px]" />
                  <span className="flex min-w-0 flex-col gap-[3px]">
                    <span className="truncate text-[17px] font-semibold">
                      {title}
                    </span>
                    <span className="text-sm text-muted">
                      표현 {expressionCount}개
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <MoreButton query={query} />

          <div className="sticky bottom-0 mt-auto flex flex-col bg-background py-5">
            <Button
              onClick={() => navigate({ pathname: PAGE_PATH.card.play, search })}
              disabled={scriptIds.length === 0}
            >
              {scriptIds.length > 0
                ? `지문 ${scriptIds.length}개로 시작`
                : '지문을 골라 주세요'}
            </Button>
          </div>
        </>
      )}
    </main>
  );
};
