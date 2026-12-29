import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
} from 'lucide-react';
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import {
  blank,
  Handles,
  pages,
  PosterGraphic,
} from '@/features/playground/activities/CanvaActivity';
import { cn } from '@/lib/utils';
import { defineLesson } from '../challenge-types';
import type { Goal } from '../session';
import { Chip, Tray } from './parts';
import {
  align,
  contrast,
  faces,
  GRAPHIC,
  headlineBox,
  inks,
  overlaps,
  settle,
  sizes,
  tooClose,
  type Box,
  type Edge,
  type FaceId,
  type Place,
  type SizeId,
} from './poster';

/** Large text needs at least this much contrast to be readable. */
const READABLE = 3;

type Layer = 'headline' | 'graphic';
type State = {
  page: number | null;
  /** Null until the guest writes their own. */
  text: string | null;
  face: FaceId | null;
  size: SizeId;
  ink: number | null;
  headline: Place;
  graphic: Place;
  selected: Layer;
};
type Action =
  | { type: 'set'; change: Partial<State> }
  | { type: 'move'; layer: Layer; to: Place };

const startingText = (goal: Goal | null) =>
  goal === 'business'
    ? 'GRAND\nOPENING'
    : goal === 'studies'
      ? 'STUDY\nCLUB'
      : goal === 'job'
        ? 'CAREER\nDAY'
        : 'AI\nWORKSHOP';

const pageOf = ({ page }: State) => (page === null ? blank : pages[page]!);
/** Until a colour is chosen, the text follows the background. */
const inkOf = (state: State) =>
  state.ink === null ? pageOf(state).ink : inks[state.ink]!.fill;
const boxes = (state: State, goal: Goal | null) => ({
  headline: headlineBox(
    state.text ?? startingText(goal),
    state.face ?? 'serif',
    state.size,
    state.headline,
  ),
  graphic: { ...state.graphic, width: GRAPHIC, height: GRAPHIC },
});

const edges: { edge: Edge; name: string; Icon: typeof AlignStartVertical }[] = [
  { edge: 'left', name: 'Left', Icon: AlignStartVertical },
  { edge: 'centre', name: 'Centre', Icon: AlignCenterVertical },
  { edge: 'right', name: 'Right', Icon: AlignEndVertical },
  { edge: 'top', name: 'Top', Icon: AlignStartHorizontal },
  { edge: 'middle', name: 'Middle', Icon: AlignCenterHorizontal },
  { edge: 'bottom', name: 'Bottom', Icon: AlignEndHorizontal },
];

export const canvaLesson = defineLesson<State, Action>({
  goals: ['creative', 'business', 'studies', 'job'],
  initial: {
    page: null,
    text: null,
    face: null,
    size: 'small',
    ink: null,
    headline: { x: 8, y: 48 },
    graphic: { x: 27, y: 38 },
    selected: 'graphic',
  },
  reduce: (state, action) =>
    action.type === 'set'
      ? { ...state, ...action.change }
      : { ...state, [action.layer]: action.to, selected: action.layer },
  challenges: [
    {
      title: 'Choose your background.',
      task: 'The background sets the mood of a poster. Pick the colour you like best.',
      brief: 'Pick a background colour.',
      hint: 'There’s no wrong choice here. Try a few and keep your favourite.',
      check: ({ page }) =>
        page === null
          ? 'Your poster is still blank. Pick any colour you like.'
          : true,
      praise: 'Great choice!',
      lesson:
        'A strong background is seen first. Everything else is chosen to work with it.',
      skill: 'Set the mood with colour',
    },
    {
      title: 'Make your headline stand out.',
      task: 'Choose a font, a size and a text colour. People should be able to read it from across a room.',
      brief: 'Choose a font, size and readable colour.',
      hint: 'Light text works on dark backgrounds, and dark text on light ones. Bigger is easier to read.',
      check: (state) => {
        if (state.text !== null && !state.text.trim())
          return 'Your poster needs a headline. Type a word or two.';
        if (!state.face) return 'Choose a font for the headline.';
        if (state.size === 'small')
          return 'That’s hard to read from a distance. Try a bigger size.';
        if (contrast(inkOf(state), pageOf(state).fill) < READABLE)
          return 'The text blends into the background. Try a colour with more contrast.';
        return true;
      },
      praise: 'That gets noticed!',
      lesson:
        'Size shows what matters most. Contrast makes sure everyone can read it.',
      skill: 'Designed a readable headline',
    },
    {
      title: 'Create a balanced layout.',
      task: 'The picture covers the headline. Drag either one, or select it and use the buttons.',
      brief: 'Arrange the headline and picture.',
      hint: 'Try the headline at the bottom and the picture at the top. Centre them both.',
      check: (state, goal) => {
        const { headline, graphic } = boxes(state, goal);
        if (overlaps(headline, graphic))
          return 'The picture still covers some of the headline. Give each its own space.';
        if (tooClose(headline))
          return 'The headline is very close to the edge. Leave a little room.';
        if (tooClose(graphic))
          return 'The picture is very close to the edge. Leave a little room.';
        return true;
      },
      praise: 'Beautifully balanced!',
      lesson:
        'Empty space separates the parts, so the eye knows where to go first.',
      skill: 'Arranged a balanced layout',
    },
  ],
  View: ({ state, act, stage, goal, guided, result }) => {
    const sheet = useRef<HTMLDivElement>(null);
    /** Where in the layer the pointer took hold, in poster units. */
    const grip = useRef<Place | null>(null);
    const set = (change: Partial<State>) => act({ type: 'set', change });
    const page = pageOf(state);
    const text = state.text ?? startingText(goal);
    const layers = boxes(state, goal);
    const face = faces.find(({ id }) => id === (state.face ?? 'serif'))!;
    const guide = guided && !result;
    const readable = contrast(inkOf(state), page.fill) >= READABLE;

    const pointerAt = (event: PointerEvent): Place => {
      const box = sheet.current!.getBoundingClientRect();
      return {
        x: ((event.clientX - box.left) / box.width) * 100,
        y: ((event.clientY - box.top) / box.width) * 100,
      };
    };
    const handlers = (layer: Layer, box: Box) => ({
      'aria-pressed': state.selected === layer,
      onClick: () => set({ selected: layer }),
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        const at = pointerAt(event);
        grip.current = { x: at.x - box.x, y: at.y - box.y };
        set({ selected: layer });
      },
      onPointerMove: (event: PointerEvent) => {
        if (!grip.current) return;
        const at = pointerAt(event);
        const to = {
          ...box,
          x: at.x - grip.current.x,
          y: at.y - grip.current.y,
        };
        act({ type: 'move', layer, to: settle(to, 2.5) });
      },
      onPointerUp: () => (grip.current = null),
      onPointerCancel: () => (grip.current = null),
      onKeyDown: (event: KeyboardEvent) => {
        const step = {
          ArrowLeft: [-3, 0],
          ArrowRight: [3, 0],
          ArrowUp: [0, -3],
          ArrowDown: [0, 3],
        }[event.key];
        if (!step) return;
        event.preventDefault();
        const to = { ...box, x: box.x + step[0]!, y: box.y + step[1]! };
        act({ type: 'move', layer, to: settle(to) });
      },
      style: {
        width: `${box.width}cqw`,
        height: `${box.height}cqw`,
        transform: `translate(${box.x}cqw, ${box.y}cqw)`,
      },
      className:
        'absolute top-0 left-0 cursor-grab touch-none outline-offset-4 active:cursor-grabbing',
    });

    const words = (
      <span
        className="block whitespace-pre text-left"
        style={{
          fontFamily: face.family,
          fontWeight: 700,
          lineHeight: face.lineHeight,
          fontSize: `${layers.headline.fontSize}cqw`,
          color: inkOf(state),
        }}
      >
        {text}
      </span>
    );
    const picture = <PosterGraphic fill="#2fd3d6" />;

    return (
      <div className="flex flex-col bg-white md:flex-row">
        <div className="grid flex-1 place-items-center bg-(--tool-soft) bg-[radial-gradient(var(--tool-line)_1px,transparent_1px)] [background-size:14px_14px] p-4 md:p-6">
          <div
            ref={sheet}
            data-outcome
            style={{ backgroundColor: page.fill }}
            className={cn(
              'ob-outcome relative aspect-4/5 overflow-hidden shadow-[0_12px_28px_-14px_rgb(20_33_61/45%)] transition-[background-color] duration-300 [container-type:size] md:w-[17rem]',
              // Smaller while styling, so it stays in view above the controls.
              stage === 1 ? 'w-[9rem]' : 'w-[13.5rem]',
            )}
          >
            {stage === 2 ? (
              <>
                <button
                  type="button"
                  aria-label={`Headline: ${text.replace(/\s+/g, ' ')}. Drag, or move with the arrow keys.`}
                  {...handlers('headline', layers.headline)}
                >
                  {words}
                  <Handles visible={state.selected === 'headline'} />
                </button>
                <button
                  type="button"
                  aria-label="Picture. Drag, or move with the arrow keys."
                  {...handlers('graphic', layers.graphic)}
                >
                  {picture}
                  <Handles visible={state.selected === 'graphic'} />
                </button>
              </>
            ) : (
              <>
                {/* The picture waits below until it is time to arrange. */}
                <div className="absolute bottom-[7cqw] left-[27cqw] size-[46cqw]">
                  {picture}
                </div>
                <div className="absolute left-[8cqw]" style={{ top: '10cqw' }}>
                  {words}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="grid content-center gap-3.5 border-(--tool-line) p-4 max-md:border-t md:w-[21.5rem] md:gap-4 md:border-l md:p-5">
          {stage === 0 && (
            <Tray label="Background">
              {pages.map(({ name, fill }, index) => (
                <Swatch
                  key={name}
                  name={name}
                  fill={fill}
                  on={state.page === index}
                  guide={guide && state.page === null}
                  onClick={() => set({ page: index })}
                />
              ))}
            </Tray>
          )}
          {stage === 1 && (
            <>
              <label className="block">
                <span className="text-sm text-body">Headline</span>
                <textarea
                  rows={2}
                  maxLength={24}
                  spellCheck={false}
                  value={text}
                  onChange={(event) => set({ text: event.target.value })}
                  className="mt-1 block w-full resize-none rounded-md border border-input px-3 pt-2 pb-1 text-ui leading-tight text-foreground outline-offset-0"
                />
              </label>
              <Tray label="Font">
                {faces.map(({ id, name }) => (
                  <Chip
                    key={id}
                    on={state.face === id}
                    guide={guide && !state.face}
                    onClick={() => set({ face: id })}
                  >
                    {name}
                  </Chip>
                ))}
              </Tray>
              <Tray label="Size">
                {sizes.map(({ id, name }) => (
                  <Chip
                    key={id}
                    on={state.size === id}
                    onClick={() => set({ size: id })}
                  >
                    {name}
                  </Chip>
                ))}
              </Tray>
              <Tray label="Text colour">
                {inks.map(({ name, fill }, index) => (
                  <Swatch
                    key={name}
                    name={`${name} text`}
                    fill={fill}
                    on={state.ink === index}
                    onClick={() => set({ ink: index })}
                  />
                ))}
              </Tray>
              <p
                className={cn(
                  'text-ui leading-snug',
                  readable ? 'text-success-text' : 'text-amber-text',
                )}
              >
                {readable
                  ? 'Contrast: easy to read'
                  : 'Contrast: too low to read easily'}
              </p>
            </>
          )}
          {stage === 2 && (
            <>
              <Tray label="Select">
                {(['headline', 'graphic'] as const).map((layer) => (
                  <Chip
                    key={layer}
                    on={state.selected === layer}
                    onClick={() => set({ selected: layer })}
                  >
                    {layer === 'headline' ? 'Headline' : 'Picture'}
                  </Chip>
                ))}
              </Tray>
              <div role="group" aria-label="Position on the page">
                <p aria-hidden className="text-sm leading-tight text-body">
                  Position
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {edges.map(({ edge, name, Icon }) => (
                    <button
                      key={edge}
                      type="button"
                      onClick={() =>
                        act({
                          type: 'move',
                          layer: state.selected,
                          to: align(layers[state.selected], edge),
                        })
                      }
                      className={cn(
                        'pressable centre-text flex min-h-14 flex-col items-center justify-center rounded-md border-[1.5px] border-(--tool-line) text-sm text-(--tool-text) hover:bg-(--tool-soft)',
                        guide &&
                          edge === 'top' &&
                          state.graphic.y === 38 &&
                          'ob-guide',
                      )}
                    >
                      <Icon aria-hidden className="mb-0.5 size-5" />
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    );
  },
});

function Swatch({
  name,
  fill,
  on,
  guide = false,
  onClick,
}: {
  name: string;
  fill: string;
  on: boolean;
  guide?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'group pressable grid size-11 place-items-center rounded-full',
        guide && 'ob-guide',
      )}
    >
      <span
        style={{ backgroundColor: fill }}
        className="size-8 rounded-full shadow-[inset_0_0_0_1px_rgb(20_33_61/22%)] transition-shadow duration-200 group-aria-pressed:shadow-[0_0_0_2px_#fff,0_0_0_4.5px_var(--tool)]"
      />
    </button>
  );
}
