import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { JobsPage } from '../pages/JobsPage';
import { JobDetailPage } from '../pages/JobDetailPage';

type PagesFixture = {
    homePage: HomePage;
    jobsPage: JobsPage;
    jobDetailPage: JobDetailPage;
};

export const test = base.extend<PagesFixture>({
    homePage: async ({ page }, use) => { await use(new HomePage(page)); },
    jobsPage: async ({ page }, use) => { await use(new JobsPage(page)); },
    jobDetailPage: async ({ page }, use) => { await use(new JobDetailPage(page)); },
});

export const expect = test.expect;
