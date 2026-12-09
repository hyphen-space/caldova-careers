/**
 * Pure, side-effect-free helpers for working with job postings.
 *
 * These operate on plain `Job[]` arrays (already loaded from the content
 * collection by the calling page) so they can be unit tested without the Astro
 * content runtime or a database.
 */
import type { Job } from '../types/job';

/**
 * Return the unique values extracted from jobs in alphabetical order.
 *
 * @param jobs - Jobs to inspect.
 * @param getValue - Extracts the value to deduplicate and sort.
 * @returns Unique values sorted alphabetically.
 */
function getUniqueSortedValues(jobs: Job[], getValue: (job: Job) => string): string[] {
    return [...new Set(jobs.map(getValue))].sort((a, b) => a.localeCompare(b));
}

/**
 * Return the unique departments represented by the supplied jobs.
 *
 * @param jobs - Jobs whose departments should be listed.
 * @returns Unique department names in alphabetical order.
 */
export function getDepartments(jobs: Job[]): string[] {
    return getUniqueSortedValues(jobs, (job) => job.department);
}

/**
 * Return the unique locations represented by the supplied jobs.
 *
 * @param jobs - Jobs whose locations should be listed.
 * @returns Unique location names in alphabetical order.
 */
export function getLocations(jobs: Job[]): string[] {
    return getUniqueSortedValues(jobs, (job) => job.location);
}

/**
 * Filter jobs by department and location without mutating the input.
 *
 * Blank filter values mean "all". When both filters are set, a job must match
 * both selections.
 *
 * @param jobs - Jobs to filter.
 * @param department - Department to match, or an empty string for all departments.
 * @param location - Location to match, or an empty string for all locations.
 * @returns Matching jobs with the same item type as the input.
 */
export function filterJobs<T extends Pick<Job, 'department' | 'location'>>(
    jobs: T[],
    department = '',
    location = '',
): T[] {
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
