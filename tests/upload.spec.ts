import { expect, test } from '@playwright/test';

test('waits for a confirmed save and retries the same shape', async ({ page }) => {
    const attempts: string[] = [];
    let listReads = 0;
    let finishFirstAttempt: () => void;
    const slowRequest = new Promise<void>((resolve) => { finishFirstAttempt = resolve; });

    await page.route('**/api/blobs', async (route) => {
        if (route.request().method() === 'GET') {
            listReads++;
            return route.fulfill({ json: { keys: [] } });
        }
        const shape = route.request().postDataJSON();
        attempts.push(JSON.stringify(shape));
        switch (attempts.length) {
            case 1:
                await slowRequest;
                return route.fulfill({ status: 503, json: { message: `Stored shape "${shape.name}"` } });
            case 2:
                return route.abort();
            case 3:
                return route.fulfill({ json: { key: 'a different shape' } });
            default:
                return route.fulfill({ json: { key: shape.name } });
        }
    });

    await page.goto('/blobs/');
    const randomize = page.getByRole('button', { name: 'Randomize' });
    const status = page.getByRole('status').filter({ hasText: /Saving your shape|Could not confirm|Shape saved/ });
    const upload = page.getByRole('button', { name: 'Upload', exact: true });
    await expect.poll(() => listReads).toBe(1);
    await upload.click();
    await expect(status).toHaveText('Saving your shape…');
    await expect(randomize).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Uploading…' })).toBeDisabled();
    await expect.poll(() => attempts.length).toBe(1);
    finishFirstAttempt!();

    const retry = page.getByRole('button', { name: 'Retry upload' });
    for (let i = 0; i < 3; i++) {
        await expect(status).toContainText('Could not confirm');
        expect(listReads).toBe(1);
        await retry.click();
    }
    await expect(status).toHaveText('Shape saved.');
    await expect(upload).toBeDisabled();
    await expect.poll(() => listReads).toBe(2);
    expect(attempts).toHaveLength(4);
    expect(new Set(attempts).size).toBe(1);
    await randomize.click();
    await expect(upload).toBeEnabled();
});

test('accepts a save receipt from the original API', async ({ page }) => {
    await page.route('**/api/blobs', async (route) => {
        if (route.request().method() === 'GET') return route.fulfill({ json: { keys: [] } });
        const { name } = route.request().postDataJSON();
        return route.fulfill({ json: { message: `Stored shape "${name}"` } });
    });
    await page.goto('/blobs/');
    await page.getByRole('button', { name: 'Upload', exact: true }).click();
    await expect(page.getByText('Shape saved.', { exact: true })).toBeVisible();
});
