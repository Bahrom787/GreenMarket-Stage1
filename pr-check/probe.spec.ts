import { test, type Page } from '@playwright/test';

/** Prints facts about a build; asserts nothing. All API answers are mocked. */
const say = (key: string, value: unknown) => console.log(`PROBE ${key} = ${JSON.stringify(value)}`);
const seller = {
  seller_id: 6, name: 'Dev marker', market: { id: 1, name: 'Dev market', type: 'SHOP', address: 'Kazan', latitude: '55.7', longitude: '49.1' },
  row: 'A', place: '12', working_hours: '10-18', short_description: 'Greens only', phone: null, whatsapp: null,
  public_slug: 'dev-marker', public_url: 'https://dev-marker.example/',
};
const item = {
  seller_product_id: 653, product_id: 169, name: 'Store Apple', catalog_name: 'Apple', group_id: 17, group_name: 'Vegetables',
  price: '125.00', unit: 'pcs', stock: '9.000', description: null, origin_country: null, supply_date: '2026-09-12', photos: [],
};
const groups = [
  { id: 17, parent_id: null, name: 'Vegetables', sort_order: 10, product_count: 12 },
  { id: 18, parent_id: null, name: 'Greens and Salads', sort_order: 20, product_count: 8 },
];

async function mock(page: Page) {
  await page.route('**/api/v1/catalog/**', async (route) => {
    const url = new URL(route.request().url());
    const p = url.pathname;
    if (p.endsWith('/groups')) return route.fulfill({ json: { groups } });
    if (p.endsWith('/markets')) return route.fulfill({ json: { markets: [seller.market] } });
    if (p.endsWith('/markets/1/sellers'))
      return route.fulfill({ json: { sellers: [
        { ...seller, market: undefined, product_count: 12 },
        { ...seller, seller_id: 7, name: 'Fruit seller', public_slug: null, public_url: null, market: undefined, product_count: 3 },
      ] } });
    if (p.endsWith('/sellers/6/products')) return route.fulfill({ json: { products: [item], page: 1, limit: 12, total: 1 } });
    if (p.endsWith('/sellers/6')) return route.fulfill({ json: seller });
    if (p.endsWith('/products')) {
      // The backend answer that pull request 57 itself documents: only name and price are accepted.
      if (!['name', 'price'].includes(url.searchParams.get('sort') ?? 'name'))
        return route.fulfill({ status: 422, json: { error: { code: 'VALIDATION_ERROR', message: 'sort is not supported', details: [] } } });
      return route.fulfill({ json: { products: [1, 2, 3, 4].map((id) => ({ id, name: `Apple ${id}`, min_price: '125.00', offer_count: 2, photos: [] })), page: 1, limit: 12, total: 4 } });
    }
    return route.fulfill({ status: 404, json: { error: { code: 'NOT_FOUND', message: 'Not found', details: [] } } });
  });
}
const here = (page: Page) => page.evaluate(() => decodeURIComponent(window.location.pathname + window.location.search));

test.beforeEach(async ({ page }) => mock(page));

for (const query of ['search=apple&group_id=17&sort=price&page=1', 'search=apple&group_id=17&sort=price&page=1&mode=global']) {
  test(`store filters ${query}`, async ({ page }) => {
    await page.goto(`/store/6/catalog?${query}`);
    await page.getByRole('button', { name: 'О магазине' }).click();
    await page.getByRole('button', { name: 'Перейти в каталог' }).click();
    await page.waitForTimeout(500);
    say('storeCatalogAfterAbout', { before: query, after: await here(page) });
  });
}

test('delivery sort', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Apple 1').waitFor();
  say('cardsWithoutSupplyDate', await page.getByText('Дата не указана').count());
  const button = page.getByRole('button', { name: 'Поставка', exact: true });
  say('deliveryButton', await button.count());
  if (!(await button.count())) return;
  await button.click();
  await page.waitForTimeout(700);
  say('afterClick', { url: await here(page), alert: await page.getByRole('alert').allInnerTexts(), products: await page.getByText(/^Apple \d/).count() });
  await page.goto('/');
  await page.waitForTimeout(1000);
  say('nextVisit', { url: await here(page), alert: await page.getByRole('alert').allInnerTexts(), products: await page.getByText(/^Apple \d/).count() });
});

for (const width of [390, 1440]) {
  test(`geometry ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const [name, path] of [['catalog', '/'], ['sellers', '/seller-list'], ['map', '/map'], ['store', '/store/6/catalog']]) {
      await page.goto(path);
      await page.waitForTimeout(1200);
      say(`geometry.${width}.${name}`, await page.evaluate(() => {
        const box = (selector: string) => {
          const b = document.querySelector(selector)?.getBoundingClientRect();
          return b ? [b.x, b.y, b.width, b.height].map(Math.round) : null;
        };
        return {
          bar: box('.gm-search-filter-bar'), map: box('.leaflet-container'),
          pageHeight: document.documentElement.scrollHeight, windowHeight: window.innerHeight,
          overflowX: document.documentElement.scrollWidth > window.innerWidth,
        };
      }));
      await page.screenshot({ path: `probe-shots/${name}-${width}.png` });
    }
  });
}
