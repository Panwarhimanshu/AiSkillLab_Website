import { useRef, useState } from 'react';
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router';
import { ArtDefs } from '@/components/art/materials';
import { Button } from '@/components/ui/button';
import { copy } from '@/copy';
import { courseEntryPath } from '@/features/handoff/course-entry';
import { activityFor } from '@/features/onboarding/activities';
import { ChallengeScreen } from '@/features/onboarding/ChallengeScreen';
import { ExitDialog } from '@/features/onboarding/ExitDialog';
import { slideAway } from '@/features/onboarding/leaving-screen';
import { OnboardingLayout } from '@/features/onboarding/OnboardingLayout';
import { useSession } from '@/features/onboarding/session';
import { ToolSelection } from '@/features/onboarding/ToolSelection';
import { toolIds, type ToolId } from '@/features/playground/tools';

const text = copy.onboarding;
const CHOOSE = '/onboarding';
const isTool = (value: string | null): value is ToolId =>
  toolIds.includes(value as ToolId);

/**
 * Two screens: choose a tool, then one short activity with it. The address
 * holds the tool, so Back, refresh and the icons in the hero all just work.
 */
export default function OnboardingPage() {
  const { step: oldStep } = useParams();
  const [params] = useSearchParams();
  const { state: visit } = useLocation() as {
    state: { chosen?: boolean } | null;
  };
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const exitButton = useRef<HTMLButtonElement>(null);
  const [session, send] = useSession();
  const [leaving, setLeaving] = useState(false);

  const asked = params.get('tool');
  const tool = isTool(asked) ? asked : null;
  const oldCourse = params.get('course');

  // Which side a new screen comes from, also for the browser's own buttons.
  const [seen, setSeen] = useState({ tool, direction: 'none' });
  if (seen.tool !== tool) {
    setSeen({ tool, direction: tool ? 'forward' : 'back' });
  }

  if (oldCourse) {
    return (
      <Navigate
        replace
        to={`/register?course=${encodeURIComponent(oldCourse)}`}
      />
    );
  }
  // Addresses from the longer version of onboarding.
  if (oldStep) return <Navigate replace to={CHOOSE} />;

  const finished = tool !== null && session.finished.includes(tool);

  const choose = (id: ToolId) => {
    send({ type: 'choose', tool: id });
    slideAway(root.current, false);
    void navigate(`${CHOOSE}?tool=${id}`, { state: { chosen: true } });
  };
  const toTools = () => {
    slideAway(root.current, true);
    // Retrace the browser's own history when it leads to the same place.
    void (visit?.chosen ? navigate(-1) : navigate(CHOOSE));
  };
  const exit = () => {
    const unfinished = tool && !finished && session.work[tool];
    if (unfinished) setLeaving(true);
    else void navigate('/');
  };

  return (
    <div ref={root} data-direction={seen.direction}>
      <title>{`${text.title} | ${copy.site.title}`}</title>
      <ArtDefs />
      <OnboardingLayout
        progress={tool ? (finished ? 2 : 1) : 0}
        onBack={tool ? toTools : exit}
        onExit={exit}
        exitButton={exitButton}
      >
        <div key={tool} className="flex flex-1 flex-col">
          {tool ? (
            <ChallengeScreen
              tool={tool}
              {...activityFor(tool)}
              work={session.work[tool]}
              solved={finished}
              onWork={(change) => send({ type: 'work', tool, change })}
              onSolve={() => send({ type: 'solve', tool })}
              onContinue={() => void navigate(courseEntryPath(tool))}
              before={
                <Button asChild variant="ghost" className="max-md:px-3">
                  <Link to={courseEntryPath(tool)}>{text.skipToCourse}</Link>
                </Button>
              }
              after={
                <Button variant="outline" size="cta" onClick={toTools}>
                  {text.another}
                </Button>
              }
            />
          ) : (
            <ToolSelection unknown={asked !== null} onChoose={choose} />
          )}
        </div>
      </OnboardingLayout>
      <ExitDialog
        open={leaving}
        onOpenChange={setLeaving}
        returnTo={exitButton}
      />
    </div>
  );
}
