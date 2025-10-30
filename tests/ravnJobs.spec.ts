import { test, expect } from '../fixtures/pagesFixture';
import { JobDetailPage } from '../pages/JobDetailPage';

test('QA Engineer Minimum Requirements should be listed', async ({ homePage, jobsPage, page, context }) => {
    // Step 1
    await homePage.navigate();
    await expect(page).toHaveTitle(/ravn/i);

    // Step 2
    await homePage.clickJobs();
    await expect(page).toHaveURL(/jobs/i);

    // Step 3 → open job (handle new tab)
    expect(await jobsPage.isJobVisible('QA Engineer')).toBeTruthy();
    const jobPage = await jobsPage.openJobByTitle('QA Engineer', context);

    // Rebind POM to the actual job page
    const jobDetailPage = new JobDetailPage(jobPage);

    // Optional: log all headings to debug if the label changes
    const allHeadings = await jobDetailPage.headings().allTextContents();
    console.log('Headings found on job page:', allHeadings);

    // Step 4
    const requirements = await jobDetailPage.getMinimumRequirements();
    console.log('Minimum Requirements for QA Engineer:');
    requirements.forEach((r, i) => console.log(`${i + 1}. ${r}`));

    // Step 5 – assertions (with helpful error when empty)
    expect(requirements.length, `No requirements found. URL: ${jobPage.url()}\nHeadings: ${JSON.stringify(allHeadings)}`)
        .toBeGreaterThan(0);

    // basic sanity: at least one looks sentence-like
    expect(requirements.some(r => /\w.{6,}/.test(r))).toBeTruthy();
});
