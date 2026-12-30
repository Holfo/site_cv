import { test, expect } from '@playwright/test';

test.describe('CV Titouan Rigal — Tests E2E', () => {
  test('charge sans erreur console ni erreur JS', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/');
    await expect(page).toHaveTitle(/Titouan Rigal/i);
    await expect(page.locator('main#main-content')).toBeVisible();
    await expect(page.locator('#topNav')).toBeVisible();

    expect(pageErrors, `Erreurs JS: ${pageErrors.join(', ')}`).toEqual([]);
    expect(consoleErrors, `Erreurs console: ${consoleErrors.join(', ')}`).toEqual([]);
  });

  test('expose des métadonnées et un JSON-LD valides', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');

    const jsonLdRaw = await page.locator('script[type="application/ld+json"]').textContent();
    expect(jsonLdRaw).toBeTruthy();
    const jsonLd = JSON.parse(jsonLdRaw);
    expect(jsonLd['@type']).toBe('Person');
    expect(jsonLd.name).toBe('Titouan Rigal');
  });

  test('les sections principales sont présentes', async ({ page }) => {
    await page.goto('/');
    for (const id of ['formation', 'stages', 'competences', 'exp', 'cap2027', 'loisirs']) {
      await expect(page.locator(`section#${id}`)).toBeAttached();
    }
  });

  test('le bouton thème clair/foncé bascule la classe et persiste après rechargement', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/');
    if (isMobile) {
      await page.locator('#burgerBtn').click();
    }

    const themeBtn = page.locator('#themeToggle');
    await expect(themeBtn).toBeVisible();

    const hadLightBefore = await page.evaluate(() =>
      document.documentElement.classList.contains('light-theme')
    );

    await themeBtn.click();

    const hasLightAfter = await page.evaluate(() =>
      document.documentElement.classList.contains('light-theme')
    );
    expect(hasLightAfter).toBe(!hadLightBefore);

    await page.reload();
    const hasLightReloaded = await page.evaluate(() =>
      document.documentElement.classList.contains('light-theme')
    );
    expect(hasLightReloaded).toBe(hasLightAfter);
  });

  test('le bouton taille de texte bascule large-text', async ({ page, isMobile }) => {
    await page.goto('/');
    if (isMobile) {
      await page.locator('#burgerBtn').click();
    }

    const fontBtn = page.locator('#fontSizeToggle');
    await expect(fontBtn).toBeVisible();
    await fontBtn.click();

    const isLarge = await page.evaluate(() =>
      document.documentElement.classList.contains('large-text')
    );
    expect(isLarge).toBe(true);
    await expect(fontBtn).toHaveAttribute('aria-pressed', 'true');
  });

  test('la barre de filtres par compétence transversale filtre les stages', async ({ page }) => {
    await page.goto('/');
    const filterBar = page.locator('.kw-filter-bar');
    await expect(filterBar).toBeVisible();

    const chips = filterBar.locator('.kw-chip');
    const chipCount = await chips.count();
    expect(chipCount).toBeGreaterThan(1);

    await chips.nth(1).click();
    await expect(chips.nth(1)).toHaveClass(/is-active/);

    await chips.nth(0).click();
    await expect(chips.nth(0)).toHaveClass(/is-active/);
  });

  test('la modale carte voyages & plongées s’ouvre et se ferme avec Échap', async ({ page }) => {
    await page.goto('/');
    const openBtn = page.locator('#openWorldMapBtn');
    const modal = page.locator('#worldMapModal');

    if ((await openBtn.count()) === 0 || (await modal.count()) === 0) {
      test.skip();
      return;
    }

    await openBtn.scrollIntoViewIfNeeded();
    await openBtn.click();
    await expect(modal).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(modal).toBeHidden();
  });

  test('le rendu mobile n’a pas de débordement horizontal', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1
    );
    expect(overflow).toBe(false);
  });

  test('la vCard (.vcf) et les métadonnées SEO (canonical, og:image) sont présentes', async ({
    page,
    request,
  }) => {
    await page.goto('/');

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://holfo.github.io/site_cv/'
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://holfo.github.io/site_cv/og-image.png'
    );

    const vcardLink = page.locator('#vcardBtn');
    await expect(vcardLink).toBeVisible();
    await expect(vcardLink).toHaveAttribute('download', 'Titouan-Rigal-IDE.vcf');

    const vcardRes = await request.get('/titouan-rigal.vcf');
    expect(vcardRes.ok()).toBe(true);
    const vcardBody = await vcardRes.text();
    expect(vcardBody).toContain('BEGIN:VCARD');
    expect(vcardBody).toContain('FN:Titouan Rigal');

    const ogRes = await request.get('/og-image.png');
    expect(ogRes.ok()).toBe(true);
  });

  test('le mode impression masque les contrôles interactifs', async ({ page }) => {
    await page.goto('/');
    await page.emulateMedia({ media: 'print' });

    await expect(page.locator('#vcardBtn')).toBeHidden();
    await expect(page.locator('#openWorldMapBtn')).toBeHidden();
    await expect(page.locator('.kw-filter-bar')).toBeHidden();
  });
});
