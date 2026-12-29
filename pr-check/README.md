# Temporary: checks of old pull requests

This branch only tests the open pull requests 16, 33, 42, 44, 55, 57 and 58 on top of the current `main`.
Each `*.patch` is `main` merged with that pull request. The workflow applies one patch per job and runs the
same steps as `ci.yml`. Nothing here is meant to be merged; the pull requests themselves are not changed.

- `16-min` keeps only the part of 16 that `main` lacks.
- `55-58` and `57-58` are two pull requests together.
- `probe.spec.ts` prints measurements and takes screenshots; it does not decide whether a job passes.
