import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  pageCount: number;
  params: string;
};

function hrefFor(page: number, params: string): string {
  const next = new URLSearchParams(params);
  if (page <= 1) next.delete("page");
  else next.set("page", String(page));
  const qs = next.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export function Pagination({ page, pageCount, params }: Props) {
  if (pageCount <= 1) return null;

  const windowSize = 2;
  const from = Math.max(1, page - windowSize);
  const to = Math.min(pageCount, page + windowSize);
  const pages: number[] = [];
  for (let i = from; i <= to; i += 1) pages.push(i);

  return (
    <nav className="mt-16 flex items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1, params)}
          className="flex h-11 w-11 items-center justify-center border border-line transition-colors hover:border-black"
          aria-label="Page précédente"
        >
          <ArrowLeftIcon className="h-4 w-4" />
        </Link>
      ) : (
        <span className="flex h-11 w-11 items-center justify-center border border-line text-grey-soft">
          <ArrowLeftIcon className="h-4 w-4" />
        </span>
      )}

      {from > 1 && (
        <>
          <Link
            href={hrefFor(1, params)}
            className="flex h-11 w-11 items-center justify-center border border-line text-[13px] transition-colors hover:border-black"
          >
            1
          </Link>
          {from > 2 && <span className="px-1 text-grey">…</span>}
        </>
      )}

      {pages.map((value) =>
        value === page ? (
          <span
            key={value}
            aria-current="page"
            className="flex h-11 w-11 items-center justify-center border border-black bg-black text-[13px] font-semibold text-white"
          >
            {value}
          </span>
        ) : (
          <Link
            key={value}
            href={hrefFor(value, params)}
            className={cn(
              "flex h-11 w-11 items-center justify-center border border-line text-[13px] transition-colors hover:border-black",
            )}
          >
            {value}
          </Link>
        ),
      )}

      {to < pageCount && (
        <>
          {to < pageCount - 1 && <span className="px-1 text-grey">…</span>}
          <Link
            href={hrefFor(pageCount, params)}
            className="flex h-11 w-11 items-center justify-center border border-line text-[13px] transition-colors hover:border-black"
          >
            {pageCount}
          </Link>
        </>
      )}

      {page < pageCount ? (
        <Link
          href={hrefFor(page + 1, params)}
          className="flex h-11 w-11 items-center justify-center border border-line transition-colors hover:border-black"
          aria-label="Page suivante"
        >
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      ) : (
        <span className="flex h-11 w-11 items-center justify-center border border-line text-grey-soft">
          <ArrowRightIcon className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
