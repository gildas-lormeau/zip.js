# Tests

## Running the tests

- `npm test` runs the suite in Node.js, Deno and Bun, against the source and the built files. It also runs the web-streams-polyfill interop test, the fidelity round-trip harness, the comparison with other zip readers, the random options of `ZipWriter`, checks the TypeScript definitions and runs the API symmetry audit. `npm run test-ci` is the same thing without the two Bun runners, and is what the workflow runs: the `Zip64 (auto)` test builds a 4GB blob to cross the zip64 boundary, which Bun holds in memory until the runner dies. Run `npm test` locally to cover Bun.
- `npm run test-chrome`, `npm run test-firefox` and `npm run test-safari` run the suite in a locally installed browser with selenium. Chrome and Firefox run headless unless `--headed` is passed to `node ./tests/browser-runner.js`, which also accepts `--exe-path <path>` to test a specific browser build and `--url-search <search>` to forward URL parameters. Safari always runs headed and requires enabling `safaridriver` once with `sudo safaridriver --enable`.
- `--build wasm|native|external|dist` selects the build under test: the runner serves `tests/zip-lib.js` re-exporting `index.js` (`wasm`, the default), `lib/zip-fs-native.js`, `lib/zip-fs-external.js` or `index.min.js` instead of the file on disk.
- `npm run test-deno-polyfill` runs the suite on Deno with the stream globals replaced by web-streams-polyfill, the platform readables stripped of `pipeTo()` and `pipeThrough()` and `CompressionStream` and `DecompressionStream` removed, which is what the Firefox 79 job of the workflow runs (see `withStreamsPolyfill` below). Browsers load the polyfill only when `TransformStream` is missing, so this is the only way to run a test against it on a developer machine: a failure that takes out the Firefox 79 job alone is reproduced here. `npm run test-ci` includes it. `npm run test-web-streams-polyfill` is the older, one round trip check of the native build against the same globals.
- `npm run test-all` runs the linters and all the tests.

## Running the tests in a browser manually

Run `npm run serve-tests` and open `http://localhost:8888/tests/` in the browser to test. This is the way to test browsers selenium does not cover.

The server supports HTTP range requests. With a server that does not, e.g. `python -m http.server`, the two HTTP range tests are skipped.

Optional URL parameters:

- `keepTests` keeps the passed tests displayed on the page.
- `withStreamsPolyfill` loads [web-streams-polyfill](https://github.com/MattiasBuelens/web-streams-polyfill) when `TransformStream` is unavailable, for browsers older than Firefox 102. It only polyfills the page: the web workers get their own scope, where `TransformStream` is still missing, so the worker script of zip.js throws when it is evaluated and the codecs run in the main scope instead. `test-worker-streams-polyfill.js` and `test-worker-streams-polyfill-native.js` are the tests covering the worker path on these browsers, by polyfilling the scope of the worker itself. They run one per build, since the WASM worker and the native worker bundle different codecs.
- `maxParallelTests` overrides the number of tests running concurrently, 16 by default. Chromium 87 needs a low value, e.g. 4: under higher load its streams implementation randomly loses a backpressure wakeup and a test hangs until the timeout.
- `script` runs a single test, named by its `script` field in `tests/tests-data.js`, e.g. `script=./test-wasm-stream-abort.js`, which is how a test is checked against unfixed code in a browser without waiting for the whole suite.

Tests requiring a feature the browser does not support, e.g. `CompressionStream` or OPFS, are reported as skipped instead of failing.

## Adding a test

Create `tests/all/test-<name>.js`. It must export an async function named `test` which throws an error on failure. Register the file in `tests/tests-data.js`.

Optional fields in `tests/tests-data.js`:

- `env`: the runtimes the test runs in, among `"browser"`, `"deno"`, `"node"` and `"bun"`. It runs everywhere by default.
- `features`: the features the test requires, among `"compressionStream"`, `"structuredClone"`, `"asyncDispose"`, `"abortReason"`, `"pipeToSignal"`, `"opfs"`, `"httpRange"`, `"moduleWorker"`, `"workerStreams"` and `"wasmBuild"`. The test is skipped when one of them is missing. `"wasmBuild"` requires the build under test, i.e. the target of `tests/zip-lib.js`, to embed the WebAssembly module. `"pipeToSignal"` is missing in Chrome 76-79, which ignore the `signal` option of `pipeTo()`.
- `sanitizeResources: false`: opts the test out of the Deno resource sanitizer, see the comment in `tests/tests-data.js`.

Six traps no `features` gate covers:

- Do not mix a native stream with a polyfilled one. Below Firefox 102 the harness polyfills `TransformStream` on the page, but the objects the platform hands back stay native, so `blob.stream().pipeThrough(new zip.ZipReaderStream())` throws there while every other engine passes. Build the source with `new ReadableStream(...)` instead, as `test-reader-stream-release.js` does, so both ends come from the same implementation. This one costs a full CI round trip to find: it takes out the two oldest Firefox jobs and nothing else, which reads like a flake until the failure line is read.

- A test can pass in every runtime `test-ci` covers and still prove nothing. The codec runs on the engine's own streams, inside a worker, and the engines differ in what they do at a failure: no browser calls a transformer's `cancel()` hook while Node and Deno do, and a failure propagates across the worker boundary at a different moment in each, so anything that depends on a value observed at that moment behaves differently there. `test-non-error-rejection.js` measures the bytes a failed entry wrote as exact under Deno and Node against a library with the fix and without it, and only the browser matrix tells the two apart. Check a test of this kind by running it against the unfixed code in a browser, `npm run test-firefox` for instance, and not by watching `test-ci` go green.

- Do not iterate a `ReadableStream` with `for await ... of`. `ReadableStream[Symbol.asyncIterator]` is missing in Chrome 76 and 87, in Firefox 102 and in Safari, which all stream fine otherwise, so it takes out four browser jobs at once. Read with `getReader()` and a `read()` loop instead. Note that the two oldest Firefox jobs pass, because below Firefox 102 the harness loads the streams polyfill, whose `ReadableStream` does implement async iteration: in this matrix a failure that spares the oldest browsers usually points at that boundary rather than at the age of the engine. Check locally by running the test after `delete ReadableStream.prototype[Symbol.asyncIterator]`.
- Release every codec the test acquires. The runners terminate the workers after each test, and `terminateWorkers()` waits for the pooled codecs to finish, so a test leaving one running hangs the whole run instead of failing, and nothing names the test responsible. A test driving a codec leak on purpose therefore has to release it itself, e.g. by cancelling the entry readables it deliberately does not read, so that its assertion is reported.
- Clear the timer of a `Promise.race` against a timeout when the other branch can win. Deno's sanitizer reports a timer started in the test and never completed as a leak, so the test fails with `Leaks detected` and no assertion of its own. The races in `test-terminate-workers.js` that only the timer could win never showed it.
- Do not build an error with `new Error(message, { cause })`. Engines older than Chrome 93 and Firefox 91 ignore the options argument, so `error.cause` is undefined there and an assertion on it takes out the six oldest jobs at once while the library is right. Assign `error.cause` by hand, as the library itself does.

## Other folders

- `tests/registration.js`: checks that every test registered in `tests-data.js` matches a file in `tests/all` exactly, run with `npm run test-registration`. It also runs in the linting job, because the browser jobs run on macOS and Windows only, whose filesystems are case-insensitive. It checks the type tests the same way, in both directions, against the `files` lists of the two configurations in `tests/types`: `tsc` compiles what the configuration names and reports nothing about a file it does not name, so an unregistered type test is never compiled at all.
- `tests/api-symmetry`: read surface against write surface audit, see [tests/api-symmetry/README.md](api-symmetry/README.md).
- `tests/fidelity`: read, rewrite and byte-compare harness, run with `npm run test-fidelity` and part of `test-ci`, see [tests/fidelity/README.md](fidelity/README.md). Unlike `corpus-run.js`, which shells out to Info-ZIP, ditto, 7zz, jar and Python and is rightly kept manual, it needs no network and no installed tool.
- `tests/other-readers`: compares the entries read in strict mode with the ones read by Python, Java and bsdtar in randomly modified zip files, run with `npm run test-other-readers` and part of `test-ci`, see [tests/other-readers/README.md](other-readers/README.md).
- `tests/random-options`: writes zip files with random options and checks them with zip.js, 7-Zip, unzip and Python, run with `npm run test-random-options` and part of `test-ci`, see [tests/random-options/README.md](random-options/README.md).
- `tests/types`: TypeScript definitions test, run with `npm run test-types`. A new file must be added to the `files` list of `tsconfig.json`, or of `tsconfig-declarations.json` for a test that needs the declarations checked rather than skipped.
- `tests/vendor`: vendored third-party code used by the tests, ignored by the linters.
- `tests/data`: fixtures, e.g. zip files, sample data and worker scripts.
