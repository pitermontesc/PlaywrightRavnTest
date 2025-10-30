import { Page, BrowserContext, expect } from '@playwright/test';

export class JobsPage {
    constructor(private page: Page) { }

    // broader match – accepts “QA”, “Quality”, “Engineer” in any order
    private qaEngineerLink = this.page.locator(
        'a, [role="link"]',
        { hasText: /(QA|Quality).*(Engineer)/i }
    );

    async isJobVisible(): Promise<boolean> {
        return this.qaEngineerLink.first().isVisible();
    }

    async openQAEngineerJob(context: BrowserContext): Promise<Page> {
        const link = this.qaEngineerLink.first();
        await expect(link).toBeVisible({ timeout: 15000 });

        const [maybeNewPage] = await Promise.all([
            context.waitForEvent('page').catch(() => null),
            link.click({ force: true })
        ]);

        const target = maybeNewPage ?? this.page;
        await target.waitForLoadState('domcontentloaded');
        await target.waitForLoadState('networkidle').catch(() => { });
        return target;
    }
}
