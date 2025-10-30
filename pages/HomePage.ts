import { Page } from '@playwright/test';

export class HomePage {
    readonly page: Page;
    readonly jobsLink: string;

    constructor(page: Page) {
        this.page = page;
        this.jobsLink = 'a[href="/jobs/"]';
    }

    async navigate() {
        await this.page.goto('https://www.ravn.co/');
    }

    async clickJobs() {
        await this.page.click(this.jobsLink);
    }
}