/**
 * Pure, side-effect-free helpers for working with job postings.
 *
 * These operate on plain `Job[]` arrays (already loaded from the content
 * collection by the calling page) so they can be unit tested without the Astro
 * content runtime or a database.
 */
import type { Job } from '../types/job';

/** Return unique, alphabetically sorted values for a job field. */
function getUniqueSortedValues(jobs: Job[], getValue: (job: Job) => string): string[] {
    return [...new Set(jobs.map(getValue))].sort((a, b) => a.localeCompare(b));
}

/** Return the unique departments represented by the supplied jobs. */
export function getDepartments(jobs: Job[]): string[] {
    return getUniqueSortedValues(jobs, (job) => job.department);
}

/** Return the unique locations represented by the supplied jobs. */
export function getLocations(jobs: Job[]): string[] {
    return getUniqueSortedValues(jobs, (job) => job.location);
}

/**
 * Filter jobs by department and location. Blank values mean "all".
 * When both filters are set, a job must match both.
 */
export function filterJobs(jobs: Job[], department = '', location = ''): Job[] {
    return jobs.filter((job) =>
        (!department || job.department === department)
        && (!location || job.location === location)
    );
}

/** Return jobs sorted by posted date, newest first (does not mutate input). */
export function sortByNewest(jobs: Job[]): Job[] {
    return [...jobs].sort(
        (a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime(),
    );
}

/**
 * Format an ISO-8601 date as a human-readable posted date,
 * e.g. "January 5, 2027". Falls back to the raw value if unparseable.
 */
export function formatPostedDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}
