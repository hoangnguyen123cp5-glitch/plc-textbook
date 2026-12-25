# Publishing PLC Textbook

Live site: https://hoangnguyen123cp5-glitch.github.io/plc-textbook/

There are two repositories:

| Repository | Visibility | Holds |
|---|---|---|
| `plc-textbook-source` | Private | This source code |
| `plc-textbook` | Public | Only the built pages, served by GitHub Pages |

Do not push source code to `plc-textbook`: it is public. In a clone made
before the split, point the remote to the private repository first:

```bash
git remote set-url origin https://github.com/hoangnguyen123cp5-glitch/plc-textbook-source.git
```

## Publish a change

Commit to `main`, then run:

```bash
scripts/publish-site.sh
```

It builds with `NEXT_PUBLIC_BASE_PATH=/plc-textbook` and pushes `out/` to the
public repository. GitHub Pages there uses **Deploy from a branch**, `main`,
folder `/ (root)`. Pushing `main` here only checks that the build works.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Blank page, CSS and JS return 404 | Built without the base path, or `.nojekyll` is missing | Publish with the script |
| Images return 404 | `<img src>` without the base path | Use `asset('/images/foo.png')` from `src/lib/asset.ts` |
