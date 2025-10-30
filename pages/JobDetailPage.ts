import { Page, expect, Locator } from '@playwright/test';

export class JobDetailPage {
    constructor(private page: Page) { }

    /** List all headings to help us verify what exists on the page */
    headings(): Locator {
        return this.page.locator('h1, h2, h3, h4, h5, h6');
    }

    /**
     * Finds a section by heading text (case-insensitive). Then:
     * 1) collects <li> items until the next heading at same/higher level
     * 2) if none, collects bullet-like paragraphs (•, -, –) below the heading
     */
    async getSectionItemsByHeader(headerText: string): Promise<string[]> {
        // Make sure something is rendered
        await this.page.waitForLoadState('domcontentloaded');

        const header = this.page.locator('h1, h2, h3, h4, h5, h6', {
            hasText: new RegExp(headerText, 'i')
        }).first();

        // If the exact header is not visible yet, try gentle scroll
        if (!(await header.isVisible().catch(() => false))) {
            await this.page.evaluate(() => window.scrollTo(0, 0));
            await header.scrollIntoViewIfNeeded().catch(() => { });
        }

        // If still not visible, we’ll still try DOM evaluation fallback
        const items = await this.page.evaluate((needle: string) => {
            const headerRegex = new RegExp(needle, 'i');
            const headers = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6'));
            const targetHeader = headers.find(h => headerRegex.test(h.textContent || ''));
            if (!targetHeader) return [];

            const targetLevel = Number(targetHeader.tagName.substring(1)); // 1..6
            const result: string[] = [];

            // walk siblings collecting <li> until next heading of same/higher level
            let node: Element | null = targetHeader.nextElementSibling;
            while (node) {
                if (/^H[1-6]$/.test(node.tagName)) {
                    const level = Number(node.tagName.substring(1));
                    if (level <= targetLevel) break;
                }

                // 1) collect <li>
                node.querySelectorAll('li').forEach(li => {
                    const txt = (li.textContent || '').trim();
                    if (txt) result.push(txt);
                });

                node = node.nextElementSibling;
            }

            if (result.length) return result;

            // 2) Fallback: bullet-like paragraphs/spans below the header
            // scan the next few siblings for bullet characters
            const bullets: string[] = [];
            node = targetHeader.nextElementSibling;
            let hops = 0;
            while (node && hops < 8) {
                const texts = Array.from(node.querySelectorAll('p, div, span'))
                    .map(n => (n.textContent || '').trim())
                    .filter(Boolean);

                for (const t of texts) {
                    // common bullet glyphs and patterns
                    if (/^[•\-\–\*]\s+.+/.test(t)) bullets.push(t.replace(/^[•\-\–\*]\s+/, '').trim());
                }

                hops++;
                node = node.nextElementSibling;
            }

            return bullets;
        }, headerText);

        return items;
    }

    async getMinimumRequirements(): Promise<string[]> {
        // Try the “Minimum Requirements” label first; many pages shorten to “Requirements”
        const candidates = ['Minimum Requirements', 'Requirements', 'What you’ll need', 'Qualifications'];

        for (const label of candidates) {
            const items = await this.getSectionItemsByHeader(label);
            if (items.length) return items;
        }
        return [];
    }
}
