import type { CourseId } from '@/features/catalogue/courses';

/**
 * The one way into a course, from anywhere on the website. Every "Start
 * Learning" and "Enrol Now" goes through here, carrying only the course ID.
 *
 * Today it opens a page that says enrolment is not open. Once accounts and the
 * LMS connection exist, that page asks the server what this person may do:
 *
 *   not signed in         sign up or log in, then return here with the course
 *   no access yet         enrol or pay, verified by the server
 *   access confirmed      open the course in the LMS
 *
 * The address is only an intention. It never proves access or payment, and the
 * LMS address must come from the server, not from this file.
 */
export const courseEntryPath = (id: CourseId) => `/register?course=${id}`;
