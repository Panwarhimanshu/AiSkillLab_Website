import { copy } from '@/copy';
import { Link } from 'react-router';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AvailableCourses, UpcomingCourses } from './CourseLists';
import { NavMenu } from './NavMenu';
import type { Menus } from './use-menus';

export function CoursesMenu({ menus }: { menus: Menus }) {
  return (
    <NavMenu
      menus={menus}
      name="courses"
      label={copy.nav.courses}
      alignOffset={-180}
      className="w-[58rem]"
    >
      <Tabs defaultValue="available">
        <div className="flex items-end justify-between border-b border-border px-7 pt-2">
          <TabsList className="border-b-0">
            <TabsTrigger value="available">
              {copy.courses.available}
            </TabsTrigger>
            <TabsTrigger value="upcoming">{copy.courses.upcoming}</TabsTrigger>
          </TabsList>
          <Link
            to="/courses"
            onClick={menus.closeForLink}
            className="centre-text flex h-12 items-center rounded-sm text-ui font-bold text-primary transition-colors duration-(--duration-press) hover:text-primary-hover"
          >
            {copy.courses.exploreAll}
          </Link>
        </div>
        {/* Equal heights, so switching tabs does not resize the panel. */}
        <TabsContent value="available" className="min-h-64 p-3.5">
          <AvailableCourses
            className="grid-cols-3 gap-x-1 gap-y-4"
            onNavigate={menus.closeForLink}
          />
        </TabsContent>
        <TabsContent value="upcoming" className="min-h-64 px-3.5 pt-5 pb-5">
          <UpcomingCourses
            className="grid-cols-3"
            onNavigate={menus.closeForLink}
          />
        </TabsContent>
      </Tabs>
    </NavMenu>
  );
}
