import { strict as assert } from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const animalSiteDir = resolve(repoRoot, 'html');

const animalPages = [
    'index.html',
    'trang-con-1.html',
    'trang-con-2.html',
    'trang-con-3.html',
    'trang-chau-1-1.html',
    'trang-chau-1-2.html',
    'trang-chau-1-3.html',
];

function localHtmlLinks(pageName) {
    const pagePath = resolve(animalSiteDir, pageName);
    const html = readFileSync(pagePath, 'utf8');
    const hrefPattern = /href\s*=\s*["']([^"']+)["']/gi;
    const links = [];

    for (const match of html.matchAll(hrefPattern)) {
        const href = match[1].trim();
        if (
            href === '' ||
            href.startsWith('#') ||
            /^[a-z][a-z0-9+.-]*:/i.test(href)
        ) {
            continue;
        }

        const [withoutHash] = href.split('#');
        const [pathname] = withoutHash.split('?');
        if (pathname.endsWith('.html')) {
            links.push(pathname);
        }
    }

    return links;
}

test('animal lesson site does not link to missing local HTML pages', () => {
    for (const page of animalPages) {
        const pagePath = resolve(animalSiteDir, page);
        assert.ok(existsSync(pagePath), `${page} should exist`);

        for (const link of localHtmlLinks(page)) {
            const target = resolve(animalSiteDir, link);
            assert.ok(
                target.startsWith(animalSiteDir),
                `${page} should not link outside the animal site: ${link}`,
            );
            assert.ok(existsSync(target), `${page} links to missing page ${link}`);
        }
    }
});
