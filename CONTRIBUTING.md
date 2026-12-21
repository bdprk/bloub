# Contributing to Bloub

## Report a bug

Try to reproduce the issue in the [playground](https://bloub.meowsora.com/), then [open an issue](https://github.com/meowsora/bloub/issues). Include the component and props you used, what you expected, and what happened. For visual issues, a screenshot or short recording and your browser version help others reproduce the behavior.

## Run the playground locally

Use Node.js 26 to match CI and the pnpm version listed in `package.json`. Install dependencies and start the playground from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Vite. The playground renders both styles side by side. Select an animation to preview it, or select it again to replay it.

## Make a change

- `src/components/` contains the React components and playback controls.
- `src/core/` calculates animation frames. Keep it independent of React, the DOM, and the system clock.
- `src/plush/` contains the textures, presets, and transitions. Run `pnpm assets` after changing the WebP files or `tools/assets.ts`.
- `playground/` contains the interactive demo.
- Component and engine tests live alongside the source. The examples in `tests/` exercise the installed npm package.

For public API changes, update the types, [README](./README.md), and [avatar reference](./docs/avatars.md) together. Add a focused regression test for a bug fix.

Describe user-visible changes under `## Unreleased` in the [changelog](./CHANGELOG.md). Include any steps users need to take when upgrading.

## Licensing

Contribute code and artwork under the [MIT license](./LICENSE). For third-party material, record the source, version, and license, and preserve the required notices.

[Upstream Bloub v0.8.0](https://github.com/NorbertBodziony/bloub/tree/37daa9b63205ebbd5fba7008df150f80ba263b05) was the [last release with MIT licensing for all components](https://github.com/NorbertBodziony/bloub/pull/18). Use that release or an earlier MIT version when porting plush code or artwork. Implement later improvements independently.

## Submit a pull request

Run `pnpm verify` before submitting. It checks formatting, linting, types, tests, and the playground build. It also installs the packed library in a temporary project, checks server rendering, and confirms that flat builds exclude plush code and images.

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) and write commit messages in English. In your pull request, describe the behavior that changed and how you verified it. Include a visual comparison for changes to appearance or motion.

## Prepare a release

Move the release notes under a heading that matches the version in `package.json`, such as `## 1.2.0` or `## 1.2.0-rc.1`. Use `###` for subsections. Keep `## Unreleased` at the top for future changes.

Run `node tools/release-notes.ts` to preview the entry. When you push the matching tag (for example, `v1.2.0`), CI checks the entry before publishing to npm, then creates a GitHub Release with those notes and a link to the full diff.
