import { CHAPTERS } from '../../config/product';

interface ChapterRailProps {
  activeChapter: number;
  onJumpTo: (id: string) => void;
}

export function ChapterRail({ activeChapter, onJumpTo }: ChapterRailProps) {
  return (
    <aside
      aria-label="Chapter index"
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
    >
      {CHAPTERS.map((chapter, idx) => {
        const active = idx === activeChapter;
        return (
          <button
            key={chapter.id}
            type="button"
            onClick={() => onJumpTo(chapter.id)}
            className="group flex cursor-pointer items-center gap-2.5"
          >
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.14em] uppercase transition-all duration-300 ${
                active
                  ? 'translate-x-0 bg-[#05070B]/70 text-[#EEF4FF] opacity-100 backdrop-blur-sm'
                  : 'translate-x-1 text-[#A7B4C9] opacity-0 group-hover:translate-x-0 group-hover:bg-[#05070B]/60 group-hover:opacity-100'
              }`}
            >
              {chapter.index} · {chapter.id}
            </span>
            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? 'h-6 w-[3px] shadow-[0_0_12px_rgba(56,189,248,0.85)]'
                  : 'h-2 w-[2px] bg-[#EEF4FF]/25 group-hover:h-3.5 group-hover:bg-[#73D1FF]/70'
              }`}
              style={active ? { backgroundColor: chapter.accent } : undefined}
            />
          </button>
        );
      })}
    </aside>
  );
}
