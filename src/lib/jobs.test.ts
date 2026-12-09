import { describe, it, expect } from 'vitest';
import {
    filterJobs,
    formatPostedDate,
    getDepartments,
    getLocations,
    sortByNewest,
} from './jobs';
import type { Job } from '../types/job';

/** Create a job fixture with configurable department and location values. */
function makeJob(
    slug: string,
    postedDate: string,
    department = 'Technology',
    location = 'Remote',
): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department,
        location,
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('getDepartments', () => {
    it('returns unique departments in alphabetical order', () => {
        const jobs = [
            makeJob('a', '2027-01-01', 'Technology'),
            makeJob('b', '2027-01-02', 'Finance'),
            makeJob('c', '2027-01-03', 'Technology'),
        ];

        expect(getDepartments(jobs)).toEqual(['Finance', 'Technology']);
    });
});

describe('getLocations', () => {
    it('returns unique locations in alphabetical order', () => {
        const jobs = [
            makeJob('a', '2027-01-01', 'Technology', 'Remote'),
            makeJob('b', '2027-01-02', 'Finance', 'Woodinville, WA, USA'),
            makeJob('c', '2027-01-03', 'Security', 'Remote'),
        ];

        expect(getLocations(jobs)).toEqual(['Remote', 'Woodinville, WA, USA']);
    });
});

describe('filterJobs', () => {
    const jobs = [
        makeJob('frontend', '2027-01-01', 'Technology', 'Remote'),
        makeJob('analyst', '2027-01-02', 'Finance', 'Woodinville, WA, USA'),
        makeJob('security', '2027-01-03', 'Security', 'Mumbai, India'),
    ];

    it('filters by department only', () => {
        expect(filterJobs(jobs, 'Finance').map((job) => job.slug)).toEqual(['analyst']);
    });

    it('filters by location only', () => {
        expect(filterJobs(jobs, '', 'Remote').map((job) => job.slug)).toEqual(['frontend']);
    });

    it('uses AND logic when department and location are combined', () => {
        expect(
            filterJobs(jobs, 'Technology', 'Remote').map((job) => job.slug),
        ).toEqual(['frontend']);
        expect(
            filterJobs(jobs, 'Finance', 'Remote'),
        ).toEqual([]);
    });

    it('restores all jobs when both filters are blank', () => {
        expect(filterJobs(jobs)).toEqual(jobs);
    });

    it('returns an empty array when no jobs match', () => {
        expect(filterJobs(jobs, 'Unknown', 'Unknown')).toEqual([]);
    });
});

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});
