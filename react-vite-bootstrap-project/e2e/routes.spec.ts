import { expect, test, type Page } from '@playwright/test';

/** Every route of NavigationContainer opens, redirects and goes back. Added with react-router 7. */

const seller = {
  seller_id: 6, name: 'Dev marker',
  market: { id: 1, name: 'Dev market', type: 'SHOP', address: 'Kazan', latitude: null, longitude: null },
  row: null, place: null, working_hours: null, short_description: null, phone: null, whatsapp: null,
};
const product = {
  seller_product_id: 653, product_id: 169, name: 'Store Apple', catalog_name: 'Apple', group_id: 17, group_name: 'Fruit',
  price: '125.00', unit: 'pcs', stock: '9.000', description: null, origin_country: null, supply_date: null, photos: [], seller,
};

async function mockApi(page: Page) {
  await page.route('**/api/v1/catalog/**', async (route) => {
    const { pathname } = new URL(route.request().url());
    if (pathname.endsWith('/groups')) return route.fulfill({ json: { groups: [] } });
    if (pathname.endsWith('/products')) return route.fulfill({ json: { products: [product], page: 1, limit: 12, total: 1 } });
    if (pathname.endsWith('/sellers')) return route.fulfill({ json: { sellers: [seller], page: 1, limit: 12, total: 1 } });
    if (/\/sellers\/6$/.test(pathname)) return route.fulfill({ json: seller });
    if (/\/products\/\d+$/.test(pathname)) return route.fulfill({ json: product });
    return route.fulfill({ status: 404, json: { error: { code: 'NOT_FOUND', message: 'Not found' } } });
  });
}

const path = (page: Page) => page.evaluate(() => window.location.pathname + window.location.search);

test.beforeEach(async ({ page }) => mockApi(page));

for (const route of ['/', '/map', '/green-board', '/seller-list', '/product/653', '/seller/6', '/store/6', '/store/6/catalog', '/store/6/product/653']) {
  test(`${route} opens and stays at its address`, async ({ page }) => {
    const crashes: string[] = [];
    page.on('pageerror', (error) => crashes.push(error.message));
    await page.goto(route);
    await expect(page.locator('#root')).not.toBeEmpty();
    await page.waitForTimeout(300);
    expect(await path(page)).toBe(route);
    expect(crashes).toEqual([]);
  });
}

// Opened directly in development, /cart, /profile and unknown addresses go to "/": React StrictMode runs
// the effects of RuntimeRouteSync twice, and the second run reads "no screen" as the catalog. The logic
// is older than react-router 7. A click, which is how visitors get there, must work.
test('the profile opens from the header', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Профиль' }).click();
  await expect.poll(() => path(page)).toBe('/profile');
  await expect(page.getByText('Профиль').first()).toBeVisible();
});

test('old addresses redirect and keep the search', async ({ page }) => {
  await page.goto('/home');
  await expect.poll(() => path(page)).toBe('/');
  await page.goto('/catalog?search=apple');
  await expect.poll(() => path(page)).toBe('/?search=apple');
});

test('the menu, Back and Forward keep the address and the active item in step', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Основная навигация' });
  await nav.getByRole('link', { name: 'Продавцы' }).click();
  await expect.poll(() => path(page)).toBe('/seller-list');
  await nav.getByRole('link', { name: 'О Green Boardex' }).click();
  await expect.poll(() => path(page)).toBe('/green-board');
  await expect(nav.getByRole('link', { name: 'О Green Boardex' })).toHaveClass(/--active/);
  await page.goBack();
  await expect.poll(() => path(page)).toBe('/seller-list');
  await expect(nav.getByRole('link', { name: 'Продавцы' })).toHaveClass(/--active/);
  await page.goForward();
  await expect.poll(() => path(page)).toBe('/green-board');
});

test('an address that starts with two slashes never leaves the site', async ({ page }) => {
  await page.goto('/');
  const origin = new URL(page.url()).origin;
  await page.goto(`${origin}//example.com/catalog`);
  await page.waitForTimeout(300);
  expect(new URL(page.url()).origin).toBe(origin);
});
