import { CourseIcon } from '@/components/icons/CourseIcon';
import { copy } from '@/copy';
import { toolIds, type ToolId } from '@/features/playground/tools';
import { Screen } from './Screen';

const text = copy.onboarding.tool;

/** Choosing a tool is the whole step: its activity opens straight away. */
export function ToolSelection({
  unknown,
  onChoose,
}: {
  /** The address asked for a tool that does not exist. */
  unknown: boolean;
  onChoose: (tool: ToolId) => void;
}) {
  return (
    <Screen
      title={text.question}
      support={unknown ? text.unknown : text.support}
    >
      <ul
        aria-label={text.label}
        className="mt-7 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-3 md:gap-4"
      >
        {toolIds.map((id) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => onChoose(id)}
              className="pressable flex size-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-b-4 border-border bg-white px-3 pt-5 pb-3.5 text-foreground active:border-primary active:bg-accent md:gap-4 md:pt-8 md:pb-6 [@media(hover:hover)]:hover:border-primary [@media(hover:hover)]:hover:bg-accent"
            >
              <CourseIcon id={id} className="size-12 md:size-16" />
              <span className="text-title text-lg leading-tight md:text-xl">
                {copy.playground.tools[id].name}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
