import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

type CarouselControlsProps = {
  /** Number of dot positions. */
  count: number;
  index: number;
  onSelect: (index: number) => void;
  onPrev: () => void;
  onNext: () => void;
  prevDisabled?: boolean;
  nextDisabled?: boolean;
  /** e.g. "projects" → "Previous projects", "Go to projects slide 2". */
  label: string;
  activeDotClassName?: string;
};

const arrowClass =
  "flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm transition-colors duration-300 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40";

const CarouselControls = ({
  count,
  index,
  onSelect,
  onPrev,
  onNext,
  prevDisabled = false,
  nextDisabled = false,
  label,
  activeDotClassName = "bg-white",
}: CarouselControlsProps) => {
  if (count <= 1) return null;

  return (
    <div className="mt-8 flex items-center justify-center gap-4 sm:mt-10">
      <button
        type="button"
        onClick={onPrev}
        disabled={prevDisabled}
        aria-label={`Previous ${label}`}
        className={arrowClass}
      >
        <HiChevronLeft className="size-6 text-white" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-1">
        {Array.from({ length: count }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(i)}
            aria-label={`Go to ${label} slide ${i + 1}`}
            aria-current={i === index ? "true" : undefined}
            className="group flex size-6 items-center justify-center"
          >
            <span
              aria-hidden="true"
              className={`block h-2 rounded-full transition-all duration-300 ${
                i === index
                  ? `w-6 ${activeDotClassName}`
                  : "w-2 bg-white/30 group-hover:bg-white/50"
              }`}
            />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        aria-label={`Next ${label}`}
        className={arrowClass}
      >
        <HiChevronRight className="size-6 text-white" aria-hidden="true" />
      </button>
    </div>
  );
};

export default CarouselControls;
