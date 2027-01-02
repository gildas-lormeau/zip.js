/**
 * zip.js is a JavaScript open-source library (BSD-3-Clause license) for
 * compressing and decompressing zip files. It has been designed to handle large amounts
 * of data. It supports notably multi-core compression, native compression with
 * compression streams, archives larger than 4GB with Zip64, split zip files, data
 * encryption, and Deflate64 decompression.
 *
 * @author Gildas Lormeau
 * @license BSD-3-Clause
 *
 * @example
 * Hello world
 * ```js
 * import {
 *   BlobReader,
 *   BlobWriter,
 *   TextReader,
 *   TextWriter,
 *   ZipReader,
 *   ZipWriter,
 * } from "@zip.js/zip.js";
 *
 * // ----
 * // Write the zip file
 * // ----
 *
 * // Creates a BlobWriter object where the zip content will be written.
 * const zipFileWriter = new BlobWriter();
 *
 * // Creates a TextReader object storing the text of the entry to add in the zip
 * // (i.e. "Hello world!").
 * const helloWorldReader = new TextReader("Hello world!");
 *
 * // Creates a ZipWriter object writing data via `zipFileWriter`, adds the entry
 * // "hello.txt" containing the text "Hello world!" via `helloWorldReader`, and
 * // closes the writer.
 * const zipWriter = new ZipWriter(zipFileWriter);
 * await zipWriter.add("hello.txt", helloWorldReader);
 * await zipWriter.close();
 *
 * // Retrieves the Blob object containing the zip content into `zipFileBlob`. It
 * // is also returned by zipWriter.close() for more convenience.
 * const zipFileBlob = await zipFileWriter.getData();
 *
 * // ----
 * // Read the zip file
 * // ----
 *
 * // Creates a BlobReader object used to read `zipFileBlob`.
 * const zipFileReader = new BlobReader(zipFileBlob);
 * // Creates a TextWriter object where the content of the first entry in the zip
 * // will be written.
 * const helloWorldWriter = new TextWriter();
 *
 * // Creates a ZipReader object reading the zip content via `zipFileReader`,
 * // retrieves metadata (name, dates, etc.) of the first entry, retrieves its
 * // content via `helloWorldWriter`, and closes the reader.
 * const zipReader = new ZipReader(zipFileReader);
 * const firstEntry = (await zipReader.getEntries()).shift();
 * const helloWorldText = await firstEntry.getData(helloWorldWriter);
 * await zipReader.close();
 *
 * // Displays "Hello world!".
 * console.log(helloWorldText);
 * ```
 *
 * @example
 * Hello world with Streams
 * ```js
 * import {
 *   BlobReader,
 *   ZipReader,
 *   ZipWriter,
 * } from "@zip.js/zip.js";
 *
 * // ----
 * // Write the zip file
 * // ----
 *
 * // Creates a TransformStream object, the zip content will be written in the
 * // `writable` property.
 * const zipFileStream = new TransformStream();
 * // Creates a Promise object resolved to the zip content returned as a Blob
 * // object retrieved from `zipFileStream.readable`.
 * const zipFileBlobPromise = new Response(zipFileStream.readable).blob();
 * // Creates a ReadableStream object storing the text of the entry to add in the
 * // zip (i.e. "Hello world!").
 * const helloWorldReadable = new Blob(["Hello world!"]).stream();
 *
 * // Creates a ZipWriter object writing data into `zipFileStream.writable`, adds
 * // the entry "hello.txt" containing the text "Hello world!" retrieved from
 * // `helloWorldReadable`, and closes the writer.
 * const zipWriter = new ZipWriter(zipFileStream.writable);
 * await zipWriter.add("hello.txt", helloWorldReadable);
 * await zipWriter.close();
 *
 * // Retrieves the Blob object containing the zip content into `zipFileBlob`.
 * const zipFileBlob = await zipFileBlobPromise;
 *
 * // ----
 * // Read the zip file
 * // ----
 *
 * // Creates a BlobReader object used to read `zipFileBlob`.
 * const zipFileReader = new BlobReader(zipFileBlob);
 * // Creates a TransformStream object, the content of the first entry in the zip
 * // will be written in the `writable` property.
 * const helloWorldStream = new TransformStream();
 * // Creates a Promise object resolved to the content of the first entry returned
 * // as text from `helloWorldStream.readable`.
 * const helloWorldTextPromise = new Response(helloWorldStream.readable).text();
 *
 * // Creates a ZipReader object reading the zip content via `zipFileReader`,
 * // retrieves metadata (name, dates, etc.) of the first entry, retrieves its
 * // content into `helloWorldStream.writable`, and closes the reader.
 * const zipReader = new ZipReader(zipFileReader);
 * const firstEntry = (await zipReader.getEntries()).shift();
 * await firstEntry.getData(helloWorldStream.writable);
 * await zipReader.close();
 *
 * // Displays "Hello world!".
 * const helloWorldText = await helloWorldTextPromise;
 * console.log(helloWorldText);
 * ```
 *
 * @example
 * Adding concurrently multiple entries in a zip file
 * ```js
 * import {
 *   BlobWriter,
 *   HttpReader,
 *   TextReader,
 *   ZipWriter,
 * } from "@zip.js/zip.js";
 *
 * const README_URL = "https://unpkg.com/@zip.js/zip.js/README.md";
 * getZipFileBlob()
 *   .then(downloadFile);
 *
 * async function getZipFileBlob() {
 *   const zipWriter = new ZipWriter(new BlobWriter("application/zip"));
 *   await Promise.all([
 *     zipWriter.add("hello.txt", new TextReader("Hello world!")),
 *     zipWriter.add("README.md", new HttpReader(README_URL)),
 *   ]);
 *   return zipWriter.close();
 * }
 *
 * function downloadFile(blob) {
 *   document.body.appendChild(Object.assign(document.createElement("a"), {
 *     download: "hello.zip",
 *     href: URL.createObjectURL(blob),
 *     textContent: "Download zip file",
 *   }));
 * }
 * ```
 *
 * @module
 */

/**
 * Represents the `FileSystemEntry` class.
 *
 * @see {@link https://wicg.github.io/entries-api/#api-entry}
 */
// deno-lint-ignore no-empty-interface
export interface FileSystemEntryLike {}

/**
 * Represents the `FileSystemHandle` class.
 *
 * @see {@link https://fs.spec.whatwg.org/#api-filesystemhandle}
 */
// deno-lint-ignore no-empty-interface
export interface FileSystemHandleLike {}

/**
 * Represents a generic `TransformStream` class.
 *
 * @see {@link https://streams.spec.whatwg.org/#generictransformstream}
 */
declare class TransformStreamLike {
  /**
   * The readable stream.
   */
  readable: ReadableStream;
  /**
   * The writable stream.
   */
  writable: WritableStream;
}

/**
 * Represents a generic class compressing data, e.g. the native `CompressionStream` class.
 *
 * @remarks The class is constructed with `(format, options)`, see {@link CompressionStreamOptions}. It can
 * declare a static `supportedFormats` property listing the formats it supports, e.g. `["deflate-raw", "gzip"]`,
 * which the library then reads instead of probing a format by constructing the class. It can also declare a
 * static `requiresModule` property set to `true` when it cannot be constructed before the module the entry point
 * loads is ready. The library then waits for the module, uses `CompressionStream` instead when the module fails
 * to load, and constructs the class with the `"gzip"` format in order to read the CRC-32 of the data from the
 * trailer, so the class must support that format.
 */
declare class CompressionStreamLike extends TransformStreamLike {
  /**
   * The formats the class supports, e.g. `["deflate-raw", "gzip"]`. When it is declared, the library reads it
   * instead of probing a format by constructing the class, which a class that requires a module cannot afford.
   */
  static supportedFormats?: string[];
  /**
   * `true` when the class cannot be constructed before the module the entry point loads is ready, i.e. the
   * WebAssembly module of zip.js or the module loaded by the `init` function passed to {@link initWorker}.
   * The library then waits for the module before constructing the class, uses `CompressionStream` instead when
   * the module fails to load, and constructs the class with the `"gzip"` format in order to read the CRC-32 of
   * the data from the trailer, so the class must support that format.
   */
  static requiresModule?: boolean;
  /**
   * Creates the stream
   *
   * @param format The compression format.
   * @param options The options.
   */
  constructor(format: string, options?: CompressionStreamOptions);
}

/**
 * Represents a generic class decompressing data, e.g. the native `DecompressionStream` class.
 *
 * @remarks The class is constructed with `(format, options)`, see {@link DecompressionStreamOptions}. It can
 * declare a static `supportedFormats` property listing the formats it supports, e.g.
 * `["deflate-raw", "deflate64-raw"]`, which the library then reads instead of probing a format by constructing
 * the class. It can also declare a static `requiresModule` property set to `true` when it cannot be constructed
 * before the module the entry point loads is ready. The library then waits for the module, and uses
 * `DecompressionStream` instead when the module fails to load.
 */
declare class DecompressionStreamLike extends TransformStreamLike {
  /**
   * The formats the class supports, e.g. `["deflate-raw", "deflate64-raw"]`. When it is declared, the library
   * reads it instead of probing a format by constructing the class, which a class that requires a module cannot
   * afford.
   */
  static supportedFormats?: string[];
  /**
   * `true` when the class cannot be constructed before the module the entry point loads is ready, i.e. the
   * WebAssembly module of zip.js or the module loaded by the `init` function passed to {@link initWorker}.
   * The library then waits for the module before constructing the class, and uses `DecompressionStream`
   * instead when the module fails to load.
   */
  static requiresModule?: boolean;
  /**
   * Creates the stream
   *
   * @param format The decompression format.
   * @param options The options.
   */
  constructor(format: string, options?: DecompressionStreamOptions);
}

export type { TransformStreamLike, CompressionStreamLike, DecompressionStreamLike };

/**
 * The version of zip.js (e.g. `"2.8.59"`), i.e. the `version` declared in the `package.json` file
 * of the library.
 */
export const VERSION: string;

/**
 * Configures zip.js
 *
 * @param configuration The configuration.
 */
export function configure(configuration: Configuration): void;

/**
 * Restores the default configuration of zip.js
 */
export function resetConfiguration(): void;

/**
 * Registers a codec for a custom compression method (e.g. Zstandard, method 93). Entries using a
 * registered method can then be written with `ZipWriter#add` and read with `FileEntry#getData`.
 *
 * Codecs registered with `CompressionStream`/`DecompressionStream` classes run on the main thread.
 * Codecs registered with a `codecURI` module URL also run in web workers: the module is imported
 * dynamically on both sides of the worker boundary.
 *
 * @param codec The codec definition.
 */
export function registerCodec(codec: CodecDefinition): void;

/**
 * Unregisters a codec previously registered with {@link registerCodec}.
 *
 * @param compressionMethod The compression method of the codec.
 */
export function unregisterCodec(compressionMethod: number): void;

/**
 * Returns the definitions of the codecs registered with {@link registerCodec}, in registration
 * order. The returned objects are snapshots: modifying them does not alter the registered codecs.
 *
 * @remarks
 * The `CompressionStream` and `DecompressionStream` classes of a codec registered with
 * {@link CodecDefinition#codecURI} only appear once the module has been imported, i.e. after the
 * first entry using the codec has been read or written.
 *
 * @returns The codec definitions.
 */
export function getRegisteredCodecs(): CodecDefinition[];

/**
 * Returns the compression methods supported in the current environment and configuration: the
 * built-in methods followed by the codecs registered with {@link registerCodec}, in registration
 * order.
 *
 * @remarks
 * The support of the built-in methods is resolved against the compression streams available when
 * the function is called, i.e. the classes set with {@link configure} and the implementations
 * embedded in the build. A caller can test whether an entry is readable by looking up
 * {@link EntryMetaData#compressionMethod} in the result and checking
 * {@link EntryMetaData#encrypted}; `FileEntry#getData` remains the authority.
 *
 * @returns The supported compression methods.
 */
export function getSupportedCompressionMethods(): SupportedCompressionMethod[];

/**
 * Represents the support of a compression method, see {@link getSupportedCompressionMethods}.
 */
export interface SupportedCompressionMethod {
  /**
   * The compression method stored in zip entry headers (e.g. `8` for Deflate).
   */
  compressionMethod: number;
  /**
   * `true` if entries can be compressed with the method. It is `undefined` when the support is
   * unknown, i.e. for a codec registered with {@link CodecDefinition#codecURI} whose module has not
   * been imported yet.
   */
  compression?: boolean;
  /**
   * `true` if entries can be decompressed with the method. It is `undefined` when the support is
   * unknown, i.e. for a codec registered with {@link CodecDefinition#codecURI} whose module has not
   * been imported yet.
   */
  decompression?: boolean;
  /**
   * `true` if the method comes from a codec registered with {@link registerCodec}.
   */
  registered: boolean;
}

/**
 * Represents a codec definition passed to {@link registerCodec}.
 */
export interface CodecDefinition {
  /**
   * The compression method stored in zip entry headers (e.g. `93` for Zstandard). The values `0`
   * (store), `8` (deflate), `9` (deflate64) and `99` (AES) are reserved.
   */
  compressionMethod: number;
  /**
   * The format name identifying the codec (e.g. `"zstd"`). It is passed as the first argument to
   * the constructors of `CompressionStream` and `DecompressionStream`.
   */
  format: string;
  /**
   * The URL of a module exporting the `CompressionStream` and/or `DecompressionStream` classes of
   * the codec. Relative URLs are resolved against {@link Configuration#baseURI}; passing an absolute
   * URL (e.g. via `import.meta.resolve()`) is recommended.
   *
   * @remarks
   * The module is imported dynamically at runtime. Bundlers and single-file builds (e.g.
   * `deno compile`) cannot follow this import, so the module must be included explicitly
   * (e.g. with `deno compile --include` or the equivalent option of the bundler).
   */
  codecURI?: string;
  /**
   * The stream implementation used to compress data, constructed with `(format, options)`, see
   * {@link CompressionStreamOptions}.
   */
  CompressionStream?: typeof CompressionStreamLike;
  /**
   * The stream implementation used to decompress data, constructed with `(format, options)`, see
   * {@link DecompressionStreamOptions}.
   */
  DecompressionStream?: typeof DecompressionStreamLike;
  /**
   * The minimum "version needed to extract" value written in zip entry headers (e.g. `63` for
   * Zstandard).
   */
  versionNeeded?: number;
}

/**
 * Represents the options passed as the second argument to the constructor of the classes
 * compressing data, i.e. {@link CodecDefinition#CompressionStream},
 * {@link Configuration#CompressionStream} and {@link Configuration#CompressionStreamFallback}.
 */
export interface CompressionStreamOptions {
  /**
   * The compression level, see {@link ZipWriterConstructorOptions#level}.
   */
  level?: number;
  /**
   * The size of the chunks in bytes, see {@link Configuration#chunkSize}.
   */
  chunkSize?: number;
  /**
   * The compression method of the entry. It allows codecs registered for several methods sharing
   * the same format to distinguish them (e.g. Reduce, methods 2 to 5).
   *
   * It is only set for the codecs registered with {@link registerCodec}.
   */
  compressionMethod?: number;
  /**
   * The uncompressed size of the entry, undefined when the size is unknown.
   * It allows codecs such as Zstandard to include the content size in the compressed frame.
   *
   * It is only set for the codecs registered with {@link registerCodec}.
   */
  uncompressedSize?: number;
}

/**
 * Represents the options passed as the second argument to the constructor of the classes
 * decompressing data, i.e. {@link CodecDefinition#DecompressionStream},
 * {@link Configuration#DecompressionStream} and {@link Configuration#DecompressionStreamFallback}.
 */
export interface DecompressionStreamOptions {
  /**
   * The size of the chunks in bytes, see {@link Configuration#chunkSize}.
   */
  chunkSize?: number;
  /**
   * `true` when the data is compressed with the Deflate64 method, the format passed as the first
   * argument being `"deflate64-raw"` instead of `"deflate-raw"`.
   *
   * It is only set for the classes decompressing the deflate methods, i.e.
   * {@link Configuration#DecompressionStream} and {@link Configuration#DecompressionStreamFallback}.
   */
  deflate64?: boolean;
  /**
   * The compression method of the entry. It allows codecs registered for several methods sharing
   * the same format to distinguish them (e.g. Reduce, methods 2 to 5).
   *
   * It is only set for the codecs registered with {@link registerCodec}.
   */
  compressionMethod?: number;
  /**
   * The general purpose bit flag of the entry, which some methods need to decode the data (e.g. the
   * dictionary size and the number of trees of Implode, or the presence of the end-of-stream marker
   * of LZMA).
   *
   * It is only set for the codecs registered with {@link registerCodec}.
   */
  rawBitFlag?: number;
  /**
   * The uncompressed size of the entry declared in its header, undefined when the size is unknown.
   * It allows size-driven decoders (e.g. Shrink, Reduce, Implode, LZMA without end-of-stream
   * marker) to stop at the exact output size instead of decoding trailing padding bits.
   *
   * It is only set for the codecs registered with {@link registerCodec}.
   */
  uncompressedSize?: number;
}

/**
 * Represents the configuration passed to {@link configure}.
 */
export interface Configuration extends WorkerConfiguration {
  /**
   * The maximum number of web workers used to compress/decompress data simultaneously.
   *
   * It also limits the number of entries each {@link ZipWriter} processes at once, even when web workers are
   * disabled. The limit applies to each writer separately.
   *
   * It must be an integer greater than 0, see {@link ERR_INVALID_MAX_WORKERS}.
   *
   * @defaultValue `navigator.hardwareConcurrency`, or 2 when the environment does not provide it
   */
  maxWorkers?: number;
  /**
   * The delay in milliseconds before idle web workers are automatically terminated. You can call `terminateWorkers()` to terminate idle workers.
   *
   * @defaultValue 5000
   */
  terminateWorkerTimeout?: number;
  /**
   * The delay in milliseconds after which the oldest pending compression/decompression task is run without a web worker when no task completes.
   *
   * It prevents deadlocks when entries read from a `ZipReader` are added concurrently into a `ZipWriter` and all the web workers are waiting for data.
   *
   * @defaultValue 5000
   */
  workerStarvationTimeout?: number;
  /**
   * The delay in milliseconds before a newly created web worker which has not sent any message is considered dead, terminated, and replaced with inline processing.
   *
   * It allows recovering from environments where web workers fail silently, e.g. extension pages blocking worker scripts via their Content Security Policy.
   *
   * @defaultValue 5000
   */
  workerStartupTimeout?: number;
  /**
   * The base URL against which the relative URIs are resolved, i.e. {@link Configuration#workerURI},
   * {@link Configuration#wasmURI} and {@link CodecDefinition#codecURI}.
   *
   * It must be a string, see {@link ERR_INVALID_BASE_URI}: it is posted to the web workers, and a `URL` object cannot be cloned.
   *
   * @defaultValue the URL of the module of zip.js
   */
  baseURI?: string;
  /**
   * The URI of the web worker.
   *
   * It allows using alternative deflate implementations or specifying a URL to the worker script if the CSP of the page blocks scripts imported from a Data URI.
   *
   * Here is an example to import the worker module as a URL (see `?url`) and avoid CSP issues:
   * ```
   * import workerURI from "@zip.js/zip.js/dist/zip-web-worker.js?url";
   *
   * configure({
   *   workerURI
   * });
   * ```
   *
   * The worker is created as a module worker, unless the URI is a Data URI or a Blob URI, in which case it is created as a classic
   * worker. See {@link Configuration#createWorker} for an example of classic worker script installing a polyfill of the Streams API.
   *
   * It can also be a function returning the URI, which is how the builds embedding the worker script produce it on demand. The
   * function is called with `useBlobURI` set to `true` first, and called again with `false` when creating the worker from the Blob
   * URI it returned failed, e.g. when the CSP of the page blocks Blob URIs. Anything else is rejected, see {@link ERR_INVALID_URI}.
   *
   * @defaultValue "./core/web-worker-wasm.js", or "./core/web-worker-native.js" for the builds using the native implementations
   */
  workerURI?: string | ((useBlobURI: boolean) => string);
  /**
   * The function used to create the web workers, taking precedence over `workerURI`.
   *
   * It lets bundlers detect the worker script statically and compile it with its imports, e.g. a custom worker script embedding alternative compression streams.
   *
   * Here is an example with a custom worker script (see {@link initWorker} for the content of the script):
   * ```
   * configure({
   *   createWorker: () => new Worker(new URL("./zip-worker.js", import.meta.url), { type: "module" })
   * });
   * ```
   *
   * It is also the way to run the web workers on engines where `TransformStream` is missing from the scope of the workers, e.g. Firefox
   * before version 102. There, the worker script of zip.js throws when it is evaluated and the data is silently compressed/decompressed
   * in the main scope instead. A polyfill imported by the page does not help, because the worker reads the globals of the Streams API
   * from its own scope, so it has to be installed by the worker itself before the worker script of zip.js runs. These engines predate
   * the support of module workers, hence the classic worker script below:
   * ```
   * // zip-worker-with-polyfill.js
   * importScripts("./web-streams-polyfill.js", "./zip-web-worker.js");
   * ```
   * ```
   * configure({
   *   createWorker: () => new Worker("./zip-worker-with-polyfill.js")
   * });
   * ```
   */
  createWorker?: () => Worker;
  /**
   * The URI of the WebAssembly module used by default implementations to compress/decompress data. It is ignored if `useCompressionStream` is set to `true` and `CompressionStream`/`DecompressionStream` are supported by the environment.
   *
   * Here is an example to import the WASM module as a URL (see `?url`) and avoid CSP issues:
   * ```
   * import wasmURI from "@zip.js/zip.js/dist/zip-module.wasm?url";
   *
   * configure({
   *   wasmURI
   * });
   * ```
   *
   * It can also be a function returning the URI, called the first time the module is needed. That is how the builds embedding the
   * WebAssembly module produce their Data URI, and the way to defer an expensive resolution until it is known to be useful.
   * Anything else is rejected, see {@link ERR_INVALID_URI}.
   *
   * @defaultValue "./core/streams/zlib-wasm/zlib-streams.wasm"
   */
  wasmURI?: string | (() => string);
  /**
   * The size of the chunks in bytes during data compression/decompression.
   *
   * Values lower than 64 are raised to 64, and a value that is not an integer greater than 0 is replaced with the default
   * value.
   *
   * @remarks
   * Every stage of the pipeline of an entry holds up to one chunk, and the data crosses the boundary of a web worker one
   * chunk per message, so a larger value costs more memory per entry in progress and buys fewer messages.
   *
   * @defaultValue 262144
   */
  chunkSize?: number;
  /**
   * The stream implementation used to compress data when `useCompressionStream` is set to `true`.
   *
   * @defaultValue the global `CompressionStream`, or `false` when the environment does not provide it
   */
  CompressionStream?: typeof CompressionStreamLike;
  /**
   * The stream implementation used to decompress data when `useCompressionStream` is set to `true`.
   *
   * @defaultValue the global `DecompressionStream`, or `false` when the environment does not provide it
   */
  DecompressionStream?: typeof DecompressionStreamLike;
  /**
   * The stream implementation used to compress data when `useCompressionStream` is set to `false`.
   *
   * @defaultValue the implementation embedded in the entry point that was imported, e.g. the WebAssembly one
   */
  CompressionStreamFallback?: typeof CompressionStreamLike;
  /**
   * The stream implementation used to decompress data when `useCompressionStream` is set to `false`.
   *
   * @defaultValue the implementation embedded in the entry point that was imported, e.g. the WebAssembly one
   */
  DecompressionStreamFallback?: typeof DecompressionStreamLike;
  /**
   * @deprecated Use {@link Configuration#CompressionStreamFallback} instead.
   */
  CompressionStreamZlib?: typeof CompressionStreamLike;
  /**
   * @deprecated Use {@link Configuration#DecompressionStreamFallback} instead.
   */
  DecompressionStreamZlib?: typeof DecompressionStreamLike;
}

/**
 * Represents configuration passed to {@link configure}, the constructor of {@link ZipReader}, {@link FileEntry#getData}, the constructor of {@link ZipWriter}, and {@link ZipWriter#add}.
 *
 * @remarks
 * The two options below are read as truthy values, they are not converted. Any non-empty string is therefore
 * `true`, `"false"` and `"0"` included. This is deliberate, so that an expression such as
 * `useWebWorkers: supported && enabled` keeps working, but it differs from the numeric options, which do accept
 * the string a form control, a query string or an environment variable yields. A boolean read from one of those
 * must be converted by the caller.
 */
export interface WorkerConfiguration {
  /**
   * `true` to use web workers to compress/decompress data in non-blocking background processes.
   *
   * @defaultValue true
   */
  useWebWorkers?: boolean;
  /**
   * `true` to use the native API `CompressionStream`/`DecompressionStream` to compress/decompress data.
   *
   * When compressing, the native API is only used when `level` is undefined or equal to 6, see {@link ZipWriterConstructorOptions#level}.
   *
   * @defaultValue true
   */
  useCompressionStream?: boolean;
}

/**
 * Terminates all the web workers
 */
export function terminateWorkers(): Promise<void>;

/**
 * Initializes a custom web worker script. This function is exposed by the `@zip.js/zip.js/worker` entry point and must be called
 * in the worker script created by {@link Configuration#createWorker} or referenced by {@link Configuration#workerURI}.
 *
 * Here is a complete example of a worker script using fflate as the compression engine, e.g. to reduce the bundle size:
 * ```
 * import { initWorker } from "@zip.js/zip.js/worker";
 * import { Deflate, Inflate } from "fflate";
 *
 * const FORMAT_DEFLATE_RAW = "deflate-raw";
 *
 * class FflateStream extends TransformStream {
 *   constructor(codec) {
 *     super({
 *       start(controller) {
 *         codec.ondata = chunk => {
 *           if (chunk.length) {
 *             controller.enqueue(chunk);
 *           }
 *         };
 *       },
 *       transform(chunk) {
 *         codec.push(chunk);
 *       },
 *       flush() {
 *         codec.push(new Uint8Array(0), true);
 *       }
 *     });
 *   }
 * }
 *
 * class CompressionStreamFallback extends FflateStream {
 *   constructor(format, { level } = {}) {
 *     checkFormat(format);
 *     super(new Deflate(level === undefined ? {} : { level }));
 *   }
 * }
 *
 * class DecompressionStreamFallback extends FflateStream {
 *   constructor(format) {
 *     checkFormat(format);
 *     super(new Inflate());
 *   }
 * }
 *
 * function checkFormat(format) {
 *   if (format != FORMAT_DEFLATE_RAW) {
 *     throw new TypeError("Unsupported compression format: " + format);
 *   }
 * }
 *
 * initWorker({ CompressionStreamFallback, DecompressionStreamFallback });
 * ```
 */
export function initWorker(options?: {
  /**
   * The stream implementation used to compress data when `useCompressionStream` is set to `false` or when `CompressionStream` is unsupported.
   */
  CompressionStreamFallback?: typeof CompressionStreamLike;
  /**
   * The stream implementation used to decompress data when `useCompressionStream` is set to `false` or when `DecompressionStream` is unsupported.
   */
  DecompressionStreamFallback?: typeof DecompressionStreamLike;
  /**
   * The function called before resolving the stream implementations, e.g. to load a WebAssembly module.
   */
  init?(config: Configuration): Promise<unknown> | unknown;
}): void;

/**
 * Returns the MIME type corresponding to a filename extension.
 *
 * @param fileExtension the extension of the filename.
 * @returns The corresponding MIME type.
 */
export function getMimeType(fileExtension: string): string;

/**
 * A `TransformStream`-like temporary buffer returned by a {@link ZipWriterConstructorOptions.createTempStream} factory.
 */
export interface TempStream {
  /**
   * The writable side, receiving the compressed data of a buffered entry.
   */
  writable: WritableStream;
  /**
   * The readable side, replayed into the final zip stream once the entry is ready.
   */
  readable: ReadableStream;
  /**
   * Optional cleanup, called once the entry has been processed (on success, error, or abort) to release any backing resource.
   */
  dispose?: () => void | Promise<void>;
}

/**
 * Options for {@link createOPFSTempStream}.
 */
export interface OPFSTempStreamOptions {
  /**
   * Spill a buffered entry to a file once its buffered data exceeds this size, in bytes. Smaller entries stay in memory.
   *
   * @defaultValue 1048576
   */
  thresholdBytes?: number;
  /**
   * Name of the OPFS sub-directory holding the temporary files.
   *
   * @defaultValue ".zip.js-temp"
   */
  directoryName?: string;
  /**
   * Returns (or resolves to) the root `FileSystemDirectoryHandle`. Defaults to `navigator.storage.getDirectory()`.
   *
   * Provide it to run inside a worker with a pre-obtained handle, or to test against a mock.
   */
  getDirectory?: () => FileSystemDirectoryHandle | Promise<FileSystemDirectoryHandle>;
}

/**
 * Builds a {@link ZipWriterConstructorOptions.createTempStream} factory that spills the data of buffered entries to the Origin Private File System (OPFS) instead of keeping it in memory.
 *
 * An entry stays in memory until it exceeds `thresholdBytes`, then spills to a temporary OPFS file that is streamed back and deleted afterwards, so peak memory stays bounded on large buffered entries.
 *
 * OPFS is a browser/worker feature; feature-detect `navigator.storage.getDirectory` (or pass `getDirectory`) before using it, and let the writer use its in-memory default elsewhere.
 *
 * @param options The options.
 * @returns A factory suitable for {@link ZipWriterConstructorOptions.createTempStream}.
 */
export function createOPFSTempStream(options?: OPFSTempStreamOptions): () => Promise<TempStream>;

/**
 * Options for {@link createBlobTempStream}.
 */
export interface BlobTempStreamOptions {
  /**
   * Spill a buffered entry to a `Blob` once its buffered data exceeds this size, in bytes. Smaller entries stay in memory.
   *
   * @defaultValue 1048576
   */
  thresholdBytes?: number;
}

/**
 * Builds a {@link ZipWriterConstructorOptions.createTempStream} factory that spills the data of buffered entries into a `Blob` instead of keeping it in memory.
 *
 * An entry stays in memory until it exceeds `thresholdBytes`, then its data is transferred incrementally into a `Blob` built with `new Response(stream).blob()` and streamed back afterwards.
 * In Chromium-based browsers, `Blob` data is managed outside the page and paged to disk under memory pressure, so peak memory stays bounded on large buffered entries without any storage permission or cleanup obligation.
 * In Firefox, the `Blob` stays in memory but the helper still reduces peak memory usage moderately (roughly 30% on large entries) by releasing staged chunks earlier.
 * In Safari, building the `Blob` retains several copies of the staged data (roughly 4 times the entry size at peak); do not use this helper there.
 * In non-browser runtimes, the helper stays functional but roughly doubles peak memory usage (staged bytes plus their `Blob` copy).
 * Outside Chromium-based browsers, prefer {@link createOPFSTempStream} or a file-backed implementation.
 *
 * @param options The options.
 * @returns A factory suitable for {@link ZipWriterConstructorOptions.createTempStream}.
 */
export function createBlobTempStream(options?: BlobTempStreamOptions): () => TempStream;

/**
 * Builds a {@link ZipWriterConstructorOptions.createTempStream} factory that spills the data of buffered entries to the Origin Private File System (OPFS) via `FileSystemSyncAccessHandle` instead of keeping it in memory.
 *
 * This is the fastest disk-backed temporary storage on the web platform: it behaves like {@link createOPFSTempStream} (same options, same bounded-memory profile) but writes roughly 2.5 times faster in Chromium and Firefox and reads back several times faster in Firefox and Safari, making disk-backed staging nearly as fast as the in-memory default.
 *
 * `FileSystemSyncAccessHandle` is only exposed in dedicated workers, so this helper requires running the {@link ZipWriter} inside a worker; it throws when created in an unsupported context unless `getDirectory` is provided.
 *
 * @param options The options.
 * @returns A factory suitable for {@link ZipWriterConstructorOptions.createTempStream}.
 */
export function createSyncAccessHandleTempStream(options?: OPFSTempStreamOptions): () => TempStream;

/**
 * Represents an instance used to read or write unknown type of data.
 *
 * zip.js can handle multiple types of data thanks to a generic API. This feature is based on 2 abstract constructors: {@link Reader} and {@link Writer}.
 * The classes inheriting from {@link Reader} help to read data from a source of data. The classes inheriting from {@link Writer} help to write data into a destination.
 */
export interface Initializable {
  /**
   * Initializes the instance, synchronously or asynchronously
   */
  init?(): Promise<void> | void;
  /**
   * `true` if the instance is initialized.
   */
  initialized?: boolean;
}

/**
 * Represents an instance used to read data from a `ReadableStream` instance.
 */
export interface ReadableReader {
  /**
   * The `ReadableStream` instance.
   */
  readable: ReadableStream;
}

/**
 * Represents an instance used to read unknown type of data.
 *
 * @example
 * Here is an example of custom {@link Reader} class used to read binary strings:
 * ```
 * class BinaryStringReader extends Reader {
 *
 *   constructor(binaryString) {
 *     super();
 *     this.binaryString = binaryString;
 *   }
 *
 *   init() {
 *     super.init();
 *     this.size = this.binaryString.length;
 *   }
 *
 *   readUint8Array(offset, length) {
 *     const result = new Uint8Array(length);
 *     for (let indexCharacter = 0; indexCharacter < length; indexCharacter++) {
 *       result[indexCharacter] = this.binaryString.charCodeAt(indexCharacter + offset) & 0xFF;
 *     }
 *     return result;
 *   }
 * }
 * ```
 *
 * @example
 * Reading a file on the filesystem with random access does not always require a custom {@link Reader}:
 * on runtimes exposing files as lazily-read `Blob` instances, the `Blob` returned by
 * `await fs.openAsBlob(path)` on Node.js or `Bun.file(path)` on Bun can be wrapped in a {@link BlobReader},
 * which reads it by byte ranges. Deno has no equivalent API yet, see https://github.com/denoland/deno/issues/32316.
 * The class below reads a
 * `Deno.FsFile` with random access instead of buffering it entirely in memory. The `seek()` and `read()`
 * calls are serialized in a queue because zip.js can read multiple byte ranges concurrently:
 * ```
 * class FsFileReader extends Reader {
 *
 *   constructor(file) {
 *     super();
 *     this.file = file;
 *     this.queue = Promise.resolve();
 *   }
 *
 *   async init() {
 *     super.init();
 *     this.size = (await this.file.stat()).size;
 *   }
 *
 *   readUint8Array(offset, length) {
 *     const result = this.queue.then(async () => {
 *       await this.file.seek(offset, Deno.SeekMode.Start);
 *       const data = new Uint8Array(length);
 *       let bytesRead = 0;
 *       while (bytesRead < length) {
 *         const count = await this.file.read(data.subarray(bytesRead));
 *         if (count === null) {
 *           return data.subarray(0, bytesRead);
 *         }
 *         bytesRead += count;
 *       }
 *       return data;
 *     });
 *     this.queue = result.catch(() => undefined);
 *     return result;
 *   }
 * }
 * ```
 */
export class Reader<Type> implements Initializable, ReadableReader {
  /**
   * Creates the {@link Reader} instance
   *
   * @param value The data to read.
   */
  constructor(value: Type);
  /**
   * The `ReadableStream` instance, a new one reading the data from its start on each access.
   */
  readable: ReadableStream;
  /**
   * The total size of the data in bytes.
   */
  size: number;
  /**
   * Initializes the instance, synchronously or asynchronously
   */
  init?(): Promise<void> | void;
  /**
   * Creates a `ReadableStream` of the data, optionally restricted to a byte range.
   *
   * The default implementation reads the data with {@link Reader#readUint8Array}. Custom readers can
   * override this method to return a stream provided natively by the underlying data source.
   *
   * @param options The options.
   * @returns The `ReadableStream` instance.
   */
  createReadable(options?: CreateReadableOptions): ReadableStream<Uint8Array>;
  /**
   * Reads a chunk of data
   *
   * @param index The byte index of the data to read.
   * @param length The length of the data to read in bytes.
   * @returns The chunk of data, or a promise resolving to it. The data must be truncated to the remaining size if the requested length is larger than the remaining size.
   */
  readUint8Array(index: number, length: number): Promise<Uint8Array> | Uint8Array;
}

/**
 * Represents the options passed to {@link Reader#createReadable}.
 */
export interface CreateReadableOptions {
  /**
   * The byte offset of the start of the range to read.
   *
   * @defaultValue 0
   */
  offset?: number;
  /**
   * The size of the range to read in bytes (until the end of the data by default).
   */
  size?: number;
  /**
   * The size in bytes of the chunks emitted by the default implementation (the `chunkSize` value
   * of the global configuration by default).
   *
   * It is normalized like {@link Configuration#chunkSize}.
   */
  chunkSize?: number;
}

/**
 * Represents a {@link Reader} instance used to read data provided as a `string`.
 */
export class TextReader extends Reader<string> {}

/**
 * Represents a {@link Reader} instance used to read data provided as a `Blob` instance.
 */
export class BlobReader extends Reader<Blob> {}

/**
 * Represents a {@link Reader} instance used to read data provided as a Data URI `string` encoded in Base64.
 */
export class Data64URIReader extends Reader<string> {}

/**
 * Represents a {@link Reader} instance used to read data provided as a `Uint8Array` instance.
 */
export class Uint8ArrayReader extends Reader<Uint8Array> {}

/**
 * Represents a {@link Reader} instance used to read data provided as an array of {@link Reader} instances,
 * {@link ReadableReader} instances or `ReadableStream` instances (e.g. split zip files).
 *
 * @remarks Elements that only provide a `ReadableStream` are buffered when the reader is initialized, since
 * mapping a global offset onto a disk requires the size of every disk.
 *
 * The volumes of a zip file cut into pieces after its creation (e.g. `.zip.001`, `.zip.002`... in 7-Zip) are
 * supported as well.
 */
export class SplitDataReader extends Reader<
  Reader<unknown>[] | ReadableReader[] | ReadableStream[]
> {}

/**
 * Represents a URL stored into a `string`.
 */
export type URLString = string;

/**
 * Represents a {@link Reader} instance used to fetch data from a URL.
 */
export class HttpReader extends Reader<URLString> {
  /**
   * The URL of the data, as passed to the constructor.
   */
  url: URLString | URL;
  /**
   * Creates the {@link HttpReader} instance
   *
   * @param url The URL of the data.
   * @param options The options.
   */
  constructor(url: URLString | URL, options?: HttpOptions);
}

/**
 * Represents a {@link Reader} instance used to fetch data from servers returning `Accept-Ranges` headers.
 */
export class HttpRangeReader extends HttpReader {
  /**
   * Creates the {@link HttpRangeReader} instance.  It is particularly useful for reading ZIP files via HTTP.
   * If you just want to add content retrieved via HTTP to a ZIP file, you can simply use
   * `Response#body` {@link https://developer.mozilla.org/en-US/docs/Web/API/Response/body} instead.
   *
   * @param url The URL of the data.
   * @param options The options.
   */
  constructor(url: URLString | URL, options?: HttpRangeOptions);
}

/**
 * Represents the options passed to the constructor of {@link HttpReader}.
 */
export interface HttpOptions extends HttpRangeOptions {
  /**
   * `true` to use `Range` headers when fetching data from servers returning `Accept-Ranges` headers.
   *
   * @defaultValue false
   */
  useRangeHeader?: boolean;
  /**
   * `true` to always use `Range` headers when fetching data.
   *
   * @defaultValue false
   */
  forceRangeRequests?: boolean;
  /**
   * `true` to prevent using `HEAD` HTTP request in order the get the size of the content.
   * `false` to explicitly use `HEAD`, this is useful in case of CORS where `Access-Control-Expose-Headers: Content-Range` is not returned by the server.
   *
   * Leaving it unset is not the same as setting it to `false` when {@link HttpOptions#useRangeHeader} or
   * {@link HttpOptions#forceRangeRequests} is set: the size is then read from a ranged `GET` request instead, and
   * only an explicit `false` restores the `HEAD` request.
   *
   * @defaultValue false, and `true` when {@link HttpOptions#useRangeHeader} or {@link HttpOptions#forceRangeRequests} is set
   */
  preventHeadRequest?: boolean;
  /**
   * `true` to read the end of the archive with the same request that gives its size, and to serve the later reads
   * landing in that range from the response instead of requesting them again, make sure beforehand that the server
   * supports a suffix range request.
   *
   * The request asks for the last 65,557 bytes, which is how far back the reader scans for the end of central directory
   * record, so it fetches nothing the reader was not going to read anyway. An archive shorter than that is fetched
   * whole, and reading it then costs a single request.
   *
   * @defaultValue false
   */
  combineSizeEocd?: boolean;
}

/**
 * Represents options passed to the constructor of {@link HttpRangeReader} and {@link HttpReader}.
 */
export interface HttpRangeOptions {
  /**
   * `true` to rely `XMLHttpRequest` instead of `fetch` to fetch data.
   *
   * @defaultValue false
   */
  useXHR?: boolean;
  /**
   * The function used to fetch the data. It takes precedence over {@link HttpRangeOptions#useXHR}
   * when set. The returned object must expose the `status`, `statusText` and `headers` properties,
   * and the `arrayBuffer()` method of the `Response` class. It must also expose the `body` property when
   * `Range` headers are used.
   *
   * @defaultValue `fetch`
   */
  fetch?(input: string, init?: RequestInit): Promise<Response>;
  /**
   * The HTTP headers.
   */
  headers?: Iterable<[string, string]> | Map<string, string>;
  /**
   * `true` to throw an {@link ERR_HTTP_RESOURCE_CHANGED} error when the `ETag`, `Last-Modified` or total size headers
   * returned by a range request differ from the ones returned by the first range request, i.e. when the resource has
   * been modified while being read. Headers missing from the responses are ignored, note that `Access-Control-Expose-Headers`
   * must include them when the resource is fetched cross-origin.
   *
   * @defaultValue true
   */
  checkResourceChanges?: boolean;
  /**
   * The maximum size in bytes of the range requests sent to read the data of an entry. The data is
   * read with as many range requests as necessary, each response body being streamed, so that the
   * size of a request never depends on the size of the entry.
   *
   * @remarks
   * Because response bodies are streamed with backpressure, this value does not bound how much data
   * is buffered in memory; it bounds the byte span, and therefore the lifetime, of each individual
   * range request. Smaller windows keep each request short-lived, which avoids the idle or duration
   * timeouts enforced by servers, CDNs and proxies when a slow consumer holds a connection open, and
   * avoids relying on the server honoring very large ranges. Set it to `Infinity` to disable windowing
   * and read each entry with a single range request covering its whole remaining length.
   *
   * @defaultValue 16777216
   */
  maximumRangeSize?: number;
}

/**
 * Represents an instance used to write data into a `WritableStream` instance.
 */
export interface WritableWriter {
  /**
   * The `WritableStream` instance.
   */
  writable: WritableStream;
  /**
   * The number of bytes written into the instance. It is set to 0 before the first write, and a value
   * set beforehand is kept and used as the starting offset instead of being reset to 0.
   *
   * The bytes of a section are added once that section is written, so the value is settled between
   * entries rather than after every chunk: an instance reading it from its own `write()` method sees
   * the total of the sections already finished. The exception is an instance yielded by a generator of
   * split disks, which is updated on each chunk written to it, so it can compute the offset of the disk
   * it is filling.
   *
   * It must therefore be assignable, see {@link ERR_WRITER_SIZE_NOT_WRITABLE}: a getter with no setter
   * is rejected when the writer is passed, not once the first entry has been written.
   */
  size?: number;
  /**
   * The maximum size of split data when creating a {@link ZipWriter} instance or when calling {@link FileEntry#getData} with a generator of {@link WritableWriter} instances.
   *
   * @remarks
   * The limit applies to this disk and to the following ones until a disk sets another limit: a disk without
   * `maxSize` keeps the limit of the previous disk, see {@link SplitDataWriter#maxSize}.
   */
  maxSize?: number;
}

/**
 * Represents an instance used to write unknown type of data.
 *
 * @example
 * Here is an example of custom {@link Writer} class used to write binary strings:
 * ```
 * class BinaryStringWriter extends Writer {
 *
 *   constructor() {
 *     super();
 *     this.binaryString = "";
 *   }
 *
 *   writeUint8Array(array) {
 *     for (let indexCharacter = 0; indexCharacter < array.length; indexCharacter++) {
 *       this.binaryString += String.fromCharCode(array[indexCharacter]);
 *     }
 *   }
 *
 *   getData() {
 *     return this.binaryString;
 *   }
 * }
 * ```
 */
export class Writer<Type> implements Initializable, WritableWriter {
  /**
   * The `WritableStream` instance.
   */
  writable: WritableStream;
  /**
   * The number of bytes written into the instance.
   */
  size: number;
  /**
   * Initializes the instance, synchronously or asynchronously
   *
   * @param size the total size of the written data in bytes.
   */
  init?(size?: number): Promise<void> | void;
  /**
   * Appends a chunk of data, synchronously or asynchronously
   *
   * @param array The chunk data to append.
   *
   * @virtual
   */
  writeUint8Array(array: Uint8Array): Promise<void> | void;
  /**
   * Retrieves all the written data
   *
   * @returns The written data, or a promise resolving to it.
   */
  getData(): Promise<Type> | Type;
}

/**
 * Represents a {@link Writer} instance used to retrieve the written data as a `string`.
 */
export class TextWriter implements Initializable, WritableWriter {
  /**
   * The `WritableStream` instance.
   */
  writable: WritableStream;
  /**
   * The number of bytes written into the instance.
   */
  size: number;
  /**
   * The encoding of the text returned by {@link TextWriter#getData}.
   */
  encoding?: string;
  /**
   * Initializes the instance asynchronously
   */
  init(): Promise<void>;
  /**
   * Creates the {@link TextWriter} instance
   *
   * @param encoding The encoding of the text.
   */
  constructor(encoding?: string);
  /**
   * Retrieves all the written data
   *
   * @returns A promise resolving to the written data.
   */
  getData(): Promise<string>;
}

/**
 * Represents a {@link WritableWriter} instance used to retrieve the written data as a `Blob` instance.
 */
export class BlobWriter implements Initializable, WritableWriter {
  /**
   * The `WritableStream` instance.
   */
  writable: WritableStream;
  /**
   * The number of bytes written into the instance.
   */
  size: number;
  /**
   * The MIME type of the content, i.e. the type of the `Blob` instance returned by
   * {@link BlobWriter#getData}.
   */
  contentType?: string;
  /**
   * Initializes the instance asynchronously
   */
  init(): Promise<void>;
  /**
   * Creates the {@link BlobWriter} instance
   *
   * @param mimeString The MIME type of the content.
   */
  constructor(mimeString?: string);
  /**
   * Retrieves all the written data
   *
   * @returns A promise resolving to the written data.
   */
  getData(): Promise<Blob>;
}

/**
 * Represents a {@link Writer} instance used to retrieve the written data as a Data URI `string` encoded in Base64.
 */
export class Data64URIWriter extends Writer<string> {
  /**
   * The MIME type of the content, i.e. the type declared by the Data URI returned by
   * {@link Data64URIWriter#getData}.
   */
  contentType?: string;
  /**
   * Creates the {@link Data64URIWriter} instance
   *
   * @param mimeString The MIME type of the content.
   */
  constructor(mimeString?: string);
}

/**
 * Represents a {@link Writer}  instance used to retrieve the written data from a generator of {@link WritableWriter}  instances  (i.e. split zip files).
 */
export class SplitDataWriter implements Initializable, WritableWriter {
  /**
   * The `WritableStream` instance.
   */
  writable: WritableStream;
  /**
   * The number of bytes written into the instance.
   */
  size: number;
  /**
   * The number of the disk being written.
   */
  diskNumber: number;
  /**
   * The byte offset of the disk being written.
   */
  diskOffset: number;
  /**
   * The maximum size of the disk being written in bytes.
   *
   * @remarks
   * It starts at the `maxSize` passed to the constructor. Each disk that sets its own
   * {@link WritableWriter#maxSize} replaces it, for that disk and the following ones.
   */
  maxSize: number;
  /**
   * The number of bytes still available on the disk being written.
   */
  availableSize: number;
  /**
   * Initializes the instance asynchronously
   */
  init(): Promise<void>;
  /**
   * Closes the disk being written, the next disk being opened when more data is written
   */
  closeDisk(): Promise<void>;
  /**
   * Creates the {@link SplitDataWriter} instance
   *
   * @param writerGenerator The generator of the writers of the disks.
   * @param maxSize The maximum size of the data written into {@link Writer} instances (default: 4GB).
   */
  constructor(writerGenerator: SplitDataWriterGenerator, maxSize?: number);
}

/**
 * Represents a generator, synchronous or asynchronous, of the writers of the disks of a split zip file, see
 * {@link SplitDataWriter}.
 *
 * @remarks
 * The value it returns when it completes, if any, is the writer of the last disk.
 */
export type SplitDataWriterGenerator =
  | AsyncGenerator<
      Writer<unknown> | WritableWriter | WritableStream,
      Writer<unknown> | WritableWriter | WritableStream | void
    >
  | Generator<
      Writer<unknown> | WritableWriter | WritableStream,
      Writer<unknown> | WritableWriter | WritableStream | void
    >;

/**
 * Represents a {@link Writer} instance used to retrieve the written data as a `Uint8Array` instance.
 *
 * @remarks
 * When reading an entry, the buffer is allocated upfront from the declared {@link EntryMetaData#uncompressedSize},
 * capped at 1032 times {@link EntryMetaData#compressedSize} (the maximum expansion ratio of deflate). The declared size
 * is not verified before the allocation, so check it against the limit your application accepts when the zip file
 * comes from an untrusted source.
 */
export class Uint8ArrayWriter extends Writer<Uint8Array<ArrayBuffer>> {
  /**
   * Creates the {@link Uint8ArrayWriter} instance
   *
   * @param defaultBufferSize The initial size of the internal buffer (default: 256KB).
   */
  constructor(defaultBufferSize?: number);
}

/**
 * Represents an instance used to create an unzipped stream.
 *
 * @remarks
 * The input is entirely read into a `Blob` before the first entry is emitted, because a zip file stores its
 * central directory at the end. This class is a convenience wrapper around {@link ZipReader} for stream
 * sources, it does not extract entries while the data is still arriving.
 *
 * As with {@link ZipReader#getEntriesGenerator}, some checks are made after the last entry has been returned: a zip
 * file is accepted only once the stream has ended without an error.
 *
 * @example
 * This example will take a zip file, decompress it and then save its files and directories to disk.
 * ```
 * import {resolve} from "https://deno.land/std/path/mod.ts";
 * import {ensureDir, ensureFile} from "https://deno.land/std/fs/mod.ts";
 *
 * for await (const entry of (await fetch(urlToZippedFile)).body.pipeThrough(new ZipReaderStream())) {
 *   const fullPath = resolve(destination, entry.filename);
 *   if (entry.directory) {
 *     await ensureDir(fullPath);
 *     continue;
 *   }
 *
 *   await ensureFile(fullPath);
 *   await entry.readable?.pipeTo((await Deno.create(fullPath)).writable);
 * }
 * ```
 */
export class ZipReaderStream<T> {
  /**
   * Creates the stream.
   *
   * @param options The options.
   */
  constructor(options?: ZipReaderConstructorOptions);

  /**
   * The readable stream.
   *
   * @remarks The properties deposited on an entry while its data is read, i.e.
   * {@link EntryMetaData#warnings} and {@link EntryMetaData#localDirectory}, are shared with the
   * chunk, so they are readable on it once its `readable` property has been consumed.
   *
   * An entry is decompressed on demand, when its `readable` property starts being read, so a chunk
   * whose data is never read costs nothing and skipping entries is free. Cancelling this stream, e.g. by
   * leaving a `for await` loop, releases the entry being read, cancels the source and closes the underlying
   * {@link ZipReader}. The `readable` property of the entry being read then fails with the reason of the
   * cancellation, or with an `AbortError` when there is none: read the entry to its end before leaving the loop.
   */
  readable: ReadableStream<
    Omit<Entry, "getData"> & { readable?: ReadableStream<Uint8Array> }
  >;

  /**
   * The writable stream.
   */
  writable: WritableStream<T>;

  /**
   * The non-fatal diagnostics on the zip file, i.e. the value of {@link ZipReader#warnings} for the underlying
   * {@link ZipReader}.
   *
   * @remarks The array is empty until the first entry is read and is complete once {@link ZipReaderStream#readable}
   * has ended, or has failed. The warnings on the data of an entry are deposited on the entry itself, see
   * {@link EntryMetaData#warnings}.
   *
   * @example
   * ```
   * const zipReaderStream = new ZipReaderStream();
   * for await (const entry of response.body.pipeThrough(zipReaderStream)) {
   *   // read the entry
   * }
   * console.log(zipReaderStream.warnings);
   * ```
   */
  readonly warnings: ArchiveWarning[];
}

/**
 * Represents an instance used to read a zip file.
 *
 * @example
 * Here is an example showing how to read the text data of the first entry from a zip file:
 * ```
 * // create a BlobReader to read with a ZipReader the zip from a Blob object
 * const reader = new zip.ZipReader(new zip.BlobReader(blob));
 *
 * // get all entries from the zip
 * const entries = await reader.getEntries();
 * if (entries.length) {
 *
 *   // get first entry content as text by using a TextWriter
 *   const text = await entries[0].getData(
 *     // writer
 *     new zip.TextWriter(),
 *     // options
 *     {
 *       onprogress: (index, max) => {
 *         // onprogress callback
 *       }
 *     }
 *   );
 *   // text contains the entry data as a String
 *   console.log(text);
 * }
 *
 * // close the ZipReader
 * await reader.close();
 * ```
 */
export class ZipReader<Type> {
  /**
   * Creates the instance
   *
   * @remarks
   * Reading a zip file requires random access because the central directory located at the end of the
   * file is read first. A `ReadableStream` instance, or an object providing only a `readable` property
   * (e.g. a file handle), is therefore buffered entirely in memory when the instance is initialized. To
   * read a large seekable resource without buffering it, pass a custom {@link Reader} implementation
   * that reads the requested byte ranges directly, or a {@link BlobReader} wrapping a lazily-read `Blob`
   * instance when the runtime provides one, e.g. `await fs.openAsBlob(path)` on Node.js or `Bun.file(path)`
   * on Bun. See {@link Reader} for an example reading a `Deno.FsFile` with random access.
   *
   * @param reader The {@link Reader} instance used to read data.
   * @param options The options.
   */
  constructor(
    reader:
      | Reader<Type>
      | ReadableReader
      | ReadableStream
      | Reader<unknown>[]
      | ReadableReader[]
      | ReadableStream[],
    options?: ZipReaderConstructorOptions
  );
  /**
   * The global comment of the zip file.
   *
   * @remarks
   * Unlike {@link EntryMetaData#comment}, it is exposed as raw bytes because the zip format defines no
   * way to record its encoding: section 4.4.26 of the zip specification says nothing about it, and the
   * end of central directory record has neither a general purpose bit flag nor an extra field, so the
   * language encoding flag (see Appendix D - Language Encoding (EFS)) cannot apply to it. Decode it with
   * the encoding agreed with the producer of the zip file.
   */
  comment: Uint8Array;
  /**
   * The data prepended before the zip file.
   */
  prependedData?: Uint8Array;
  /**
   * The data appended after the zip file.
   */
  appendedData?: Uint8Array;
  /**
   * The data of the digital signature record of the central directory (see
   * {@link ZipWriterCloseOptions#signCentralDirectory}), if the zip file contains one.
   *
   * @remarks
   * zip.js does not verify signatures. The signed data is the central directory records, read at
   * {@link ZipReader#directoryOffset}, and it never includes the digital signature record itself. Some writers
   * (e.g. SecureZIP) store that record inside {@link ZipReader#directoryLength}, so verifying the whole declared
   * range would always fail.
   */
  digitalSignature?: Uint8Array;
  /**
   * The offset of the central directory in the zip file.
   */
  directoryOffset?: number;
  /**
   * The length in bytes of the central directory as declared in the end of central directory record. Some
   * writers (e.g. SecureZIP) include the digital signature record in that length, so subtract
   * `6 + digitalSignature.length` from it when the record is stored inside the declared range.
   */
  directoryLength?: number;
  /**
   * The non-fatal diagnostics deposited while reading the entries, replaced every time
   * {@link ZipReader#getEntries} or {@link ZipReader#getEntriesGenerator} runs.
   *
   * @remarks
   * A warning reports a characteristic of the zip file observed in data the parse had already read: depositing
   * one never costs additional I/O, and a well-formed zip file deposits none. Each
   * {@link ArchiveWarning#reason} value is deposited at most once per call, with
   * {@link ArchiveWarning#filename} naming the first entry it applies to when it applies to an entry.
   *
   * Two kinds of reasons are deposited. Observations are always non-fatal: {@link WARNING_UNSORTED_CENTRAL_DIRECTORY},
   * {@link WARNING_UNKNOWN_VERSION} (the low byte of the "version needed to extract" field exceeds the highest
   * known zip specification version; the high byte is ignored because some writers store a host identifier in it),
   * {@link WARNING_COMPRESSED_PATCHED_DATA} (bit 5 of the general purpose bit flag),
   * {@link WARNING_MALFORMED_EXTRA_FIELD}, {@link WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA},
   * {@link WARNING_WRAPPED_ENTRIES_COUNT} and {@link WARNING_PREPENDED_CENTRAL_DIRECTORY} (the prepended data
   * holds a central directory of its own, i.e. another archive precedes this one and other readers may report
   * its entries instead). The other reasons are the checks that
   * `strictness: "strict"` rejects with {@link ERR_AMBIGUOUS_ARCHIVE}: when the effective strictness tolerates
   * one of them and the evidence is already in hand, the same reason string is deposited as a warning instead —
   * {@link WARNING_APPENDED_DATA}, {@link WARNING_PREPENDED_DATA}, {@link WARNING_TRAILING_CENTRAL_DIRECTORY_DATA},
   * {@link WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET}, {@link WARNING_DUPLICATE_FILENAME},
   * {@link WARNING_TRUNCATED_COMMENT}, {@link WARNING_DIRECTORY_WITH_DATA}, {@link WARNING_MISMATCHED_UNICODE_PATH},
   * {@link WARNING_MISMATCHED_DISK_NUMBERS} and {@link WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY}.
   * {@link WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY} is deposited when the comment of the zip file holds a record
   * that points to no central directory. When the record points to one, `"balanced"` rejects the zip file like
   * `"strict"`, and `"tolerant"` reads the last record and reports the stale one as
   * {@link WARNING_TRAILING_CENTRAL_DIRECTORY_DATA}. {@link WARNING_MISSING_ZIP64_EXTRA_FIELD} is deposited when an
   * entry cannot be read because its central directory record lacks a Zip64 extra field, and `"strict"` throws
   * {@link ERR_EXTRAFIELD_ZIP64_NOT_FOUND} for it.
   *
   * The warnings related to the local file header of an entry are deposited on
   * {@link EntryMetaData#warnings} when its data is read, not here.
   */
  warnings?: ArchiveWarning[];
  /**
   * Returns all the entries in the zip file
   *
   * @param options The options.
   * @returns A promise resolving to an `array` of {@link Entry} instances.
   */
  getEntries(options?: ZipReaderGetEntriesOptions): Promise<Entry[]>;
  /**
   * Returns a generator used to iterate on all the entries in the zip file
   *
   * @remarks Some checks need the whole central directory and are made after the last entry has been returned, e.g.
   * the detection of duplicate filenames or of prepended data when {@link GetEntriesOptions#strictness} is
   * `"strict"`. The zip file is accepted only once the iteration has ended without an error.
   *
   * @param options The options.
   * @returns An asynchronous generator of {@link Entry} instances.
   */
  getEntriesGenerator(
    options?: ZipReaderGetEntriesOptions
  ): AsyncGenerator<Entry, boolean>;
  /**
   * Closes the zip file
   *
   * @remarks It cancels the `ReadableStream` instances passed to the constructor when nothing has been read
   * from them, which are the only resources a {@link ZipReader} instance can hold. It does nothing otherwise: the
   * stream is already consumed once {@link ZipReader#getEntries} has read the entries into memory, and the
   * {@link Reader} instances are never closed, they belong to the caller. The entries returned by
   * {@link ZipReader#getEntries} can therefore still be read after calling it.
   */
  close(): Promise<void>;
  /**
   * Calls {@link ZipReader#close}, making the instance usable with `await using`
   *
   * @remarks
   * The method is only defined when the runtime provides `Symbol.asyncDispose`. Its declaration is
   * ignored by TypeScript versions that do not declare the symbol either, i.e. before 5.2 or without
   * the `esnext.disposable` library, so that the declarations of the library keep compiling there.
   */
  // @ts-ignore Symbol.asyncDispose is declared from TypeScript 5.2 with the esnext.disposable library
  [Symbol.asyncDispose](): Promise<void>;
}

/**
 * Returns `true` if the data looks like a zip file, i.e. if {@link ZipReader#getEntries} called on the same
 * data with the same options would locate the archive structure instead of throwing
 * {@link ERR_EOCDR_NOT_FOUND} or the {@link ERR_AMBIGUOUS_ARCHIVE} error caused by appended data.
 *
 * @remarks
 * The probe runs the same search as {@link ZipReader}: it locates the end of central directory record with
 * the end-anchored backward scan and verifies that a central directory record is stored where it points,
 * without parsing the entries. `true` therefore means the data is a plausible zip container, not that every
 * entry can be read: a truncated or otherwise damaged central directory is only detected by calling
 * {@link ZipReader#getEntries}. Formats built on zip, e.g. office documents or Java archives, return `true`.
 *
 * Like the {@link ZipReader} constructor, a `ReadableStream` or an object providing only a `readable`
 * property is buffered entirely in memory before probing, which defeats the purpose of a cheap probe; prefer
 * a seekable {@link Reader} input.
 *
 * @param reader The {@link Reader} instance used to read data.
 * @param options The options.
 * @returns A promise resolving to `true` if the data looks like a zip file.
 */
export function isZipFile(
  reader:
    | Reader<unknown>
    | ReadableReader
    | ReadableStream
    | Reader<unknown>[]
    | ReadableReader[]
    | ReadableStream[],
  options?: IsZipFileOptions
): Promise<boolean>;

/**
 * Represents the options passed to {@link isZipFile}.
 */
export interface IsZipFileOptions {
  /**
   * The tolerance of the probe, with the same semantics and default as
   * {@link ZipReaderConstructorOptions#strictness}: it selects the default amount of tolerated appended data
   * (0 for `"strict"`, 65535 bytes for `"balanced"`, unlimited for `"tolerant"`) and `"strict"` also returns
   * `false` when multiple end of central directory records reach the end of the data.
   *
   * @defaultValue "balanced"
   */
  strictness?: "strict" | "balanced" | "tolerant";
  /**
   * The maximum number of bytes tolerated after the end of central directory record, overriding the default
   * selected by {@link IsZipFileOptions#strictness}, with the same semantics as
   * {@link ZipReaderConstructorOptions#maxAppendedDataSize}.
   */
  maxAppendedDataSize?: number;
}

/**
 * Represents the options passed to the constructor of {@link ZipReader}, and `{@link ZipDirectory}#import*`.
 */
export interface ZipReaderConstructorOptions
  extends ZipReaderOptions,
    GetEntriesOptions,
    WorkerConfiguration {
  /**
   * `true` to extract the prepended data into {@link ZipReader#prependedData}.
   *
   * @defaultValue false
   */
  extractPrependedData?: boolean;
  /**
   * `true` to extract the appended data into {@link ZipReader#appendedData}.
   *
   * @defaultValue false
   */
  extractAppendedData?: boolean;
}

/**
 * Represents the options passed to {@link ZipReader#getEntries} and {@link ZipReader#getEntriesGenerator}.
 */
export interface ZipReaderGetEntriesOptions
  extends GetEntriesOptions,
    EntryOnprogressOptions {
  /**
   * Cancels this listing without affecting subsequent reads of the entries. Defaults to the
   * signal passed to the {@link ZipReader} constructor.
   *
   * The signal is checked between the steps of the listing, which does not yield to the event loop
   * while it parses the central directory. An abort triggered by another task, e.g. a user action,
   * is therefore seen once the listing waits for data or completes, not in the middle of the parsing.
   */
  signal?: AbortSignal;
}

/**
 * Represents options passed to the constructor of {@link ZipReader}, {@link ZipReader#getEntries} and {@link ZipReader#getEntriesGenerator}.
 */
export interface GetEntriesOptions {
  /**
   * The encoding of the filename of the entry.
   *
   * The option is ignored when the general purpose bit 11 is set in the header of the entry: such a
   * filename is always decoded as UTF-8. It is only read when the bit is not set. When the option is not
   * set either, a filename holding bytes outside ASCII is decoded as UTF-8 if they form valid UTF-8, since
   * many writers store UTF-8 without setting the bit (macOS Archive Utility, `ditto`, the macOS build of
   * Info-ZIP `zip`, Java 6), and as IBM Code Page 437 otherwise. Set the option to decode such filenames
   * as another legacy encoding instead.
   */
  filenameEncoding?: string;
  /**
   * The encoding of the comment of the entry.
   *
   * The option is ignored when the general purpose bit 11 is set in the header of the entry, and valid
   * UTF-8 is detected when the option is not set, see {@link GetEntriesOptions#filenameEncoding}.
   */
  commentEncoding?: string;
  /**
   * The function called for decoding the filename and the comment of the entry.
   *
   * @param value The raw text value.
   * @param encoding The encoding of the text.
   * @param type The type of the decoded text, `"filename"` or `"comment"`.
   * @returns The decoded text value or `undefined` if the raw text value should be decoded by zip.js.
   */
  decodeText?(value: Uint8Array, encoding: string, type: "filename" | "comment"): string | undefined;
  /**
   * `true` to throw an {@link ERR_AMBIGUOUS_ARCHIVE} error when the archive could be parsed differently by other
   * tools. This detects data before or after the zip structure (e.g. a self-extracting archive stub or a
   * concatenated archive), central directory records not accounted for by the end of central directory record, an
   * end of central directory record disagreeing with its zip64 counterpart, another end of central directory record
   * in the comment, a comment longer than the file, disk numbers of a split zip file in a file that is not split,
   * directories holding data without a name ending with `/`, a UTF-8 filename disagreeing with its Unicode Path
   * extra field, and duplicate filenames. Filenames are compared exactly, after
   * {@link GetEntriesOptions#normalizeFilename}: two names differing only by letter case or by Unicode normalization
   * form are distinct entries, even though they collide on a case-insensitive or normalizing filesystem. The local
   * file headers of the directories are validated as well, which costs one read per directory, unless
   * {@link ZipReaderOptions#checkLocalDirectory} is set to `false`. When reading the content of an entry, it also
   * validates the local file header against the central directory record (see
   * {@link ZipReaderOptions#checkAmbiguity}).
   *
   * This is the boolean form of {@link GetEntriesOptions#strictness}: `true` means `"strict"` and `false` means
   * any value but `"strict"`. When both options are set, the value passed to {@link ZipReader#getEntries} takes
   * precedence over the value passed to the constructor of {@link ZipReader}, and `strictness` takes precedence
   * over `checkAmbiguity` when both are set at the same level. `false` downgrades an inherited `"strict"` value
   * to `"balanced"` and leaves an inherited `"tolerant"` value unchanged.
   *
   * @defaultValue false
   */
  checkAmbiguity?: boolean;
  /**
   * How tolerant the reader should be when the archive can be parsed in more than one way.
   *
   * - `"strict"`: reject anything another tool could interpret differently. The end of central directory
   * record must sit exactly at the end of the file, no data may precede the zip structure, and the local file
   * headers must agree with the central directory records. Equivalent to {@link GetEntriesOptions#checkAmbiguity}
   * set to `true`.
   * - `"balanced"`: select the last end of central directory record whose comment reaches the end of the file
   * and that points to a central directory, ignore stale records left by in-place updates as well as records
   * forged inside a comment, and tolerate a self-extracting stub or up to
   * {@link GetEntriesOptions#maxAppendedDataSize} bytes of appended data. Throw an {@link ERR_AMBIGUOUS_ARCHIVE}
   * error only when two or more records reach the end of the file and each points to a central directory, which
   * cannot be disambiguated. A record that reaches the end of the file but points to no central directory (an
   * empty archive) is only selected when no record points to one.
   * - `"tolerant"`: never reject a parseable archive, except when {@link GetEntriesOptions#maxAppendedDataSize}
   * is set explicitly and exceeded; recover by selecting the last end of central directory record that reaches
   * the end of the file and points to a central directory (or, failing that, the last one that reaches the end
   * of the file).
   *
   * @defaultValue "balanced"
   */
  strictness?: "strict" | "balanced" | "tolerant";
  /**
   * How strictly the filename of each entry should be validated. A rejected name throws an
   * {@link ERR_UNSAFE_FILENAME} error carrying the offending name in its `filename` property.
   *
   * - `"strict"`: reject the names rejected by `"balanced"`, plus the names that do not map cleanly to a file
   * path, i.e. empty names, names containing an empty path component (e.g. `"a//b.txt"`) or one made only of
   * dots and spaces (e.g. `"."`, `"..."` or `".. "`), and names containing a NUL character.
   * - `"balanced"`: reject names that would escape the directory they are extracted into, i.e. names containing
   * a `".."` path component delimited by slashes or by backslashes (e.g. `"..\\file.txt"`, which a Windows host
   * resolves as a parent directory), and absolute names, i.e. names starting with `"/"`, with a drive letter
   * (e.g. `"C:/file.txt"`) or with a backslash (root-relative and UNC paths on Windows).
   * - `"tolerant"`: never reject a name.
   *
   * A backslash is otherwise not interpreted as a path separator: it is a valid filename character on UNIX
   * systems, and it also occurs as the trail byte of legitimate double-byte filenames (e.g. CP932) decoded with
   * another charset.
   *
   * Names are validated, never rewritten: the filename reported for an entry is the one its central directory
   * record stores, decoded, or the one of its Unicode Path extra field when the entry carries a valid one (see
   * {@link EntryMetaData#extraFieldUnicodePath}), and the bytes of the record stay available in
   * {@link EntryMetaData#rawFilename}. The name validated is that final name.
   *
   * @defaultValue The value of {@link GetEntriesOptions#strictness}.
   */
  filenameValidation?: "strict" | "balanced" | "tolerant";
  /**
   * The function called for normalizing the filename of each entry, e.g. to repair the names rejected by
   * {@link GetEntriesOptions#filenameValidation}.
   *
   * It is called with the decoded filename, after {@link GetEntriesOptions#decodeText} and after a valid Unicode
   * Path extra field (see {@link EntryMetaData#extraFieldUnicodePath}) has replaced the name, and before the name
   * is validated, so a name it fails to repair is still rejected. The returned name becomes the name of the entry:
   * it is used to detect directory entries by their trailing `"/"`, and to detect duplicate filenames when
   * {@link GetEntriesOptions#checkAmbiguity} is set, so two names normalized into the same name are reported as
   * an {@link ERR_AMBIGUOUS_ARCHIVE} error instead of silently shadowing each other. The raw filename remains
   * available in {@link EntryMetaData#rawFilename}.
   *
   * @param filename The decoded filename.
   * @returns The normalized filename or `undefined` to keep the decoded filename.
   */
  normalizeFilename?(filename: string): string | undefined;
  /**
   * The maximum number of bytes tolerated after the zip structure before the archive is rejected. Defaults to
   * `0` when {@link GetEntriesOptions#strictness} is `"strict"`, `65535` when it is `"balanced"`, and `Infinity`
   * when it is `"tolerant"`.
   *
   * An explicit value takes precedence over the strictness default at every level, so it can loosen `"strict"`
   * or reintroduce a rejection under `"tolerant"`. It also bounds how far back the end of central directory
   * record is searched for, so a value smaller than the amount of data actually appended surfaces an
   * {@link ERR_EOCDR_NOT_FOUND} error when the record lies beyond the searched region and an
   * {@link ERR_AMBIGUOUS_ARCHIVE} error otherwise.
   */
  maxAppendedDataSize?: number;
  /**
   * The function called for decrypting the central directory when it is encrypted (see the Strong Encryption
   * Specification in the ZIP format specification). Without this function, reading such an archive throws an
   * {@link ERR_ENCRYPTED_CENTRAL_DIRECTORY} error. zip.js provides the encrypted data and the related metadata
   * but does not implement the decryption itself.
   *
   * @param data The raw data stored in place of the central directory, i.e. the decryption header followed by
   * the encrypted (and possibly compressed) central directory, as stored in the zip file.
   * @param encryptionInfo The encryption metadata read from the Zip64 end of central directory record, or
   * `undefined` if the zip file does not contain a version 2 record.
   * @returns The decrypted and decompressed central directory records.
   */
  decryptCentralDirectory?(
    data: Uint8Array,
    encryptionInfo?: DirectoryEncryptionInfo
  ): Uint8Array | PromiseLike<Uint8Array>;
}

/**
 * Represents the encryption metadata of an encrypted central directory (see
 * {@link GetEntriesOptions#decryptCentralDirectory}), read from the version 2 Zip64 end of central directory
 * record.
 */
export interface DirectoryEncryptionInfo {
  /**
   * The raw data of the extensible data sector of the record.
   */
  rawExtensibleData: Uint8Array;
  /**
   * The compression method applied to the central directory before encryption.
   */
  compressionMethod?: number;
  /**
   * The size of the compressed and encrypted central directory.
   */
  compressedSize?: number;
  /**
   * The size of the central directory once decrypted and decompressed.
   */
  uncompressedSize?: number;
  /**
   * The identifier of the encryption algorithm (e.g. `0x6610` for AES-256).
   */
  encryptionAlgorithm?: number;
  /**
   * The key size in bits.
   */
  bitLength?: number;
  /**
   * The processing flags (e.g. `0x0001` for password-based encryption).
   */
  flags?: number;
  /**
   * The identifier of the hash algorithm used for the password validation data.
   */
  hashAlgorithm?: number;
  /**
   * The password validation data.
   */
  hashData?: Uint8Array;
}

/**
 * Represents options passed to the constructor of {@link ZipReader} and {@link FileEntry#getData}.
 */
export interface ZipReaderOptions {
  /**
   * How tolerant the reader should be when the local file header of an entry disagrees with its central
   * directory record.
   *
   * - `"strict"`: compare the filename, the general purpose bit flag, the compression method, the CRC-32
   * checksum and the sizes, and throw an {@link ERR_AMBIGUOUS_ARCHIVE} error on any difference. Also throw it
   * when an encrypted entry to decrypt holds no data (see {@link WARNING_MISSING_ENCRYPTION_HEADER}).
   * - `"balanced"`: compare everything except the filename, and throw on any difference.
   * - `"tolerant"`: compare everything except the filename, and deposit the differences on
   * {@link EntryMetaData#warnings} instead of throwing.
   *
   * Every field except the filename is read from the local file header anyway, to locate the entry data, so
   * the comparison `"balanced"` performs reads no additional bytes. Comparing the filename reads the filename
   * bytes as well, which costs one extra read per entry whenever the local file header carries no extra field
   * — the common case in practice, and the reason the filename is left out below `"strict"`. Use
   * {@link ZipReaderOptions#checkLocalDirectory} to request or suppress the whole comparison explicitly, and
   * {@link ZipReaderOptions#checkLocalFilename} to include or exclude the filename on its own.
   *
   * @defaultValue "balanced"
   */
  strictness?: "strict" | "balanced" | "tolerant";
  /**
   * `true` to throw an {@link ERR_AMBIGUOUS_ARCHIVE} error when calling {@link FileEntry#getData} if the local
   * file header of the entry disagrees with its central directory record in a way that could make other tools
   * (e.g. streaming readers based on local file headers) interpret the entry differently. This detects mismatched
   * filenames, general purpose bit flags (encryption, data descriptor and language encoding flags), compression
   * methods, CRC-32 checksums and sizes. The extra fields are not compared because the zip specification allows
   * them to differ. A local file header whose CRC-32 checksum and sizes are all zero without the data descriptor
   * flag is tolerated, because some streaming writers leave these fields blank. When the entry has a data
   * descriptor, its CRC-32 checksum and sizes are compared with the central directory record instead, provided
   * the descriptor is read, i.e. when {@link ZipReaderOptions#checkOverlappingEntry} is set.
   *
   * This is the boolean form of {@link ZipReaderOptions#strictness}: `true` means `"strict"` and `false` means
   * any value but `"strict"`. When both options are set, the value passed to {@link FileEntry#getData} takes
   * precedence over the value passed to the constructor of {@link ZipReader}, and `strictness` takes precedence
   * over `checkAmbiguity` when both are set at the same level. `false` downgrades an inherited `"strict"` value
   * to `"balanced"` and leaves an inherited `"tolerant"` value unchanged.
   *
   * @defaultValue false
   */
  checkAmbiguity?: boolean;
  /**
   * `true` to reject the entry with an {@link ERR_AMBIGUOUS_ARCHIVE} error when its local file header
   * disagrees with its central directory record while calling {@link FileEntry#getData}, `false` to deposit
   * the differences on {@link EntryMetaData#warnings} instead. When {@link ZipReaderOptions#strictness} is
   * `"strict"`, `false` also prevents {@link ZipReader#getEntries} from reading the local file headers of the
   * directories. This is the entry-level half of
   * {@link ZipReaderOptions#checkAmbiguity}, exposed on its own so it can be enabled without the archive-level
   * checks and disabled without giving up the rest of {@link ZipReaderOptions#strictness}. It is the only way to
   * validate the local file headers of a self-extracting archive, since
   * {@link GetEntriesOptions#checkAmbiguity} rejects prepended data outright.
   *
   * `true` compares the filename as well, like {@link ZipReaderOptions#strictness} set to `"strict"`; `false`
   * compares everything except the filename, like `"tolerant"`. Set
   * {@link ZipReaderOptions#checkLocalFilename} to control the filename comparison on its own. An explicit
   * value takes precedence over the strictness default at every level.
   *
   * @defaultValue `true` when {@link ZipReaderOptions#strictness} is `"strict"` or `"balanced"`, `false` when
   * it is `"tolerant"`.
   */
  checkLocalDirectory?: boolean;
  /**
   * `true` to compare the filename of the local file header with the one of the central directory record when
   * calling {@link FileEntry#getData}, `false` to leave the filename out of that comparison.
   *
   * Comparing the filename costs one extra read per entry whenever the local file header carries no extra
   * field, which is why it is left out below {@link ZipReaderOptions#strictness} set to `"strict"`. This option
   * selects what is compared without changing whether a difference throws or warns, which
   * {@link ZipReaderOptions#checkLocalDirectory} decides. It is therefore the only way to obtain
   * {@link WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME} as a warning, with
   * `{ checkLocalFilename: true, checkLocalDirectory: false }`, and the only way to keep every other check of
   * `"strict"` without paying the extra read, with `{ checkLocalFilename: false, strictness: "strict" }`.
   *
   * @defaultValue the value of {@link ZipReaderOptions#checkLocalDirectory} when it is set, otherwise `true`
   * when {@link ZipReaderOptions#strictness} is `"strict"` and `false` when it is `"balanced"` or
   * `"tolerant"`.
   */
  checkLocalFilename?: boolean;
  /**
   * `true` to check only if the password is valid.
   *
   * The option is ignored by {@link FileEntry#arrayBuffer} and by the entries of {@link ZipReaderStream}, which always
   * return the content.
   *
   * @defaultValue false
   */
  checkPasswordOnly?: boolean;
  /**
   * `true` to verify the CRC-32 checksum of the entry against the value stored in the zip file. The verification
   * is run on the decompressed data and covers the whole read pipeline. It also applies to entries encrypted with
   * AES in AE-1 format. It is skipped for entries in AE-2 format because they store a zeroed CRC-32 value.
   *
   * @defaultValue false
   */
  checkCrc32?: boolean;
  /**
   * `true` to verify the authentication code of entries encrypted with AES. The verification detects encrypted
   * data tampered or corrupted after the encryption.
   *
   * @defaultValue true
   */
  checkAuthenticationCode?: boolean;
  /**
   * `true` to check the CRC-32 checksum of the entry.
   *
   * @deprecated Use {@link ZipReaderOptions#checkCrc32} instead.
   *
   * @defaultValue false
   */
  checkSignature?: boolean;
  /**
   * `true` to throw an {@link ERR_OVERLAPPING_ENTRY} error when calling {@link FileEntry#getData} if the entry
   *  overlaps with another entry on which {@link FileEntry#getData} has already been called (with the option
   * `checkOverlappingEntry` or  `checkOverlappingEntryOnly` set to `true`).
   *
   * @remarks
   * When the option is not set, an entry whose header or compressed data overlaps another entry already read
   * without the option is rejected with the same error, unless {@link ZipReaderOptions#strictness} is
   * `"tolerant"`. Without this check, a small zip file could store many entries sharing the same compressed data
   * and expand it once per entry. The data descriptors are not read in this case, so they are not part of the
   * comparison. Set the option to `true` to include them, or to `false` to read overlapping entries, e.g. in a
   * zip file storing identical files only once.
   *
   * @defaultValue `undefined`, i.e. the check ignores the data descriptors and is disabled when
   * {@link ZipReaderOptions#strictness} is `"tolerant"`.
   */
  checkOverlappingEntry?: boolean;
  /**
   * `true` to throw an {@link ERR_OVERLAPPING_ENTRY} error when calling {@link FileEntry#getData} if the entry
   *  overlaps with another entry on which {@link FileEntry#getData} has already been called (with the option
   * `checkOverlappingEntry` or  `checkOverlappingEntryOnly` set to `true`) without trying to read the content of the
   * entry.
   *
   * {@link FileEntry#arrayBuffer} and the entries of {@link ZipReaderStream} always return the content, the option is
   * the same as {@link ZipReaderOptions#checkOverlappingEntry} for them.
   *
   * @defaultValue false
   */
  checkOverlappingEntryOnly?: boolean;
  /**
   * The password used to decrypt the content of the entry.
   *
   * It is encoded in UTF-8. The zip format does not define the encoding of ZipCrypto passwords: use
   * {@link ZipReaderOptions#rawPassword} for files created with another encoding, e.g. by old DOS or Windows
   * tools.
   */
  password?: string;
  /**
   * `true` to read the data as-is without decompressing it and without decrypting it, `"compressed"` to decrypt
   * it without decompressing it.
   *
   * @remarks
   * The codecs run in a fixed order, the data is decrypted and then decompressed, so this option selects how
   * many of these two stages are skipped rather than which one. `"compressed"` therefore returns the data of the
   * entry still compressed but no longer encrypted, and it is the only way to obtain it: the value `true` returns
   * the stored bytes, which are still encrypted, and an unset value returns the content itself. Reading an entry
   * which is not encrypted gives the same result with `true` and with `"compressed"`.
   *
   * Since the encryption is undone, `"compressed"` needs the {@link ZipReaderOptions#password} option and
   * throws an {@link ERR_INVALID_PASSWORD} error when it is wrong, whereas `true` never looks at the password.
   * The {@link ZipReaderOptions#checkAuthenticationCode} option applies as well. The
   * {@link ZipReaderOptions#checkCrc32} option does not, since the CRC32 of the entry describes its
   * content and the content is not decompressed.
   *
   * Two entries holding the same content encrypted with two different passwords differ when they are read with
   * `true`, because the salt is drawn per entry. Read with `"compressed"` they are identical when the content was
   * compressed identically, i.e. with the same engine, the same compression level and the same options, which
   * is what makes it possible to detect duplicate encrypted entries without decompressing them. Equal
   * compressed data implies equal content, but different compressed data does not imply different content.
   *
   * A value which is neither a boolean, `"compressed"` nor unset throws an {@link ERR_INVALID_PASS_THROUGH_VALUE}
   * error. The filesystem API copies entries verbatim and only accepts a boolean, see
   * {@link ERR_UNSUPPORTED_PASS_THROUGH_VALUE}.
   */
  passThrough?: boolean | "compressed";
  /**
   * The password used to decrypt the content of the entry (raw).
   */
  rawPassword?: Uint8Array;
  /**
   * The `AbortSignal` instance used to cancel decompression. When passed to the {@link ZipReader}
   * constructor, it also applies to entry listing.
   *
   * A signal already aborted when the operation starts rejects it with {@link ERR_ABORTED} as the
   * reason of the `AbortError`, or with `signal.reason` when it is set, without relying on the
   * `signal` option of `pipeTo` that the oldest supported engines ignore. A signal aborted while the
   * entry is being read rejects the operation as well, whether its compressed data is still being
   * consumed or its content still being written; on those engines, the content is written to the end
   * before the operation is rejected.
   *
   * An operation waiting for a {@link Reader} or for a free web worker is rejected without waiting any longer. A
   * pending call to {@link Reader#readUint8Array} is not cancelled, e.g. the HTTP request it has sent: use
   * {@link HttpRangeOptions#fetch} to pass the signal to the request.
   */
  signal?: AbortSignal;
  /**
   * `true` to prevent closing of {@link WritableWriter#writable} when calling {@link FileEntry#getData}.
   *
   * @remarks
   * For {@link FileEntry#getData} and {@link ZipFileEntry#getData}, a successful read closes a
   * caller-supplied writable stream. A failed read aborts it with the read error, even if no bytes
   * were written. Setting this option to `true` prevents both actions.
   * {@link ZipReaderOptions#checkPasswordOnly} and {@link ZipReaderOptions#checkOverlappingEntryOnly} leave
   * the caller's stream untouched with {@link FileEntry#getData}. {@link ZipFileEntry#getData} ignores them
   * and writes the content.
   *
   * Writers that return data, such as {@link BlobWriter} and {@link TextWriter}, manage their own
   * streams and ignore this option. If the read fails before any output, the same writer can be
   * used for another attempt. After a partial write, use a fresh writer.
   *
   * @defaultValue false
   */
  preventClose?: boolean;
}

/**
 * Represents the parsed general purpose bit flag of an entry.
 */
export interface EntryBitFlag {
  /**
   * The compression option bits.
   */
  level: number;
  /**
   * `true` if the entry data is followed by a data descriptor.
   */
  dataDescriptor: boolean;
  /**
   * `true` if general purpose bit 6 (PKWARE Strong Encryption) is set. This is distinct from WinZip AES.
   */
  strongEncryption: boolean;
  /**
   * `true` if the filename and the comment are encoded in UTF-8 (EFS).
   */
  languageEncodingFlag: boolean;
}
/**
 * Represents an extra field record of an entry.
 */
export interface EntryExtraField {
  /**
   * The type (header id) of the extra field.
   */
  type: number;
  /**
   * The data of the extra field.
   */
  data: Uint8Array;
}
/**
 * Represents the AES extra field record of an entry.
 */
export interface EntryExtraFieldAES extends EntryExtraField {
  /**
   * The encryption strength (1, 2 or 3).
   */
  strength?: number;
  /**
   * The vendor version (1 for AE-1, 2 for AE-2). Entries in AE-1 format store the CRC-32 checksum of the content,
   * entries in AE-2 format store a zeroed value.
   */
  vendorVersion?: number;
  /**
   * The vendor identifier.
   */
  vendorId?: number;
  /**
   * The compression method stored in the header of the entry, i.e. `99` for a WinZip AES entry.
   */
  originalCompressionMethod?: number;
  /**
   * The real compression method of the entry, stored in the AES extra field because the header carries `99`
   * instead. This is the value reported by {@link EntryMetaData#compressionMethod}.
   */
  compressionMethod?: number;
}
/**
 * Represents a Unix extra field record storing timestamps: the Info-ZIP Unix type 1 extra field (0x5855),
 * written notably by macOS Archive Utility and `ditto`, or the PKWARE Unix extra field (0x000d). Both store
 * the last access/modification dates as 32-bit Unix times, followed by the optional uid/gid in the local
 * file header.
 */
export interface EntryExtraFieldUnixDates extends EntryExtraField {
  /**
   * The last access date.
   */
  lastAccessDate?: Date;
  /**
   * The last modification date.
   */
  lastModDate?: Date;
  /**
   * The Unix user id.
   */
  uid?: number;
  /**
   * The Unix group id.
   */
  gid?: number;
}
/**
 * Represents a Unicode path or comment extra field record of an entry.
 */
export interface EntryExtraFieldUnicode extends EntryExtraField {
  /**
   * `true` if the extra field is consistent with the entry metadata.
   */
  valid?: boolean;
  /**
   * The version of the extra field.
   */
  version?: number;
  /**
   * The filename stored in the extra field, when it is a Unicode path extra field (0x7075).
   */
  filename?: string;
  /**
   * The comment stored in the extra field, when it is a Unicode comment extra field (0x6375).
   */
  comment?: string;
}
/**
 * Represents the Zip64 extra field record of an entry. Each property is only defined when the matching field
 * of the header was set to its maximum value, i.e. when the real value had to be stored in the extra field.
 */
export interface EntryExtraFieldZip64 extends EntryExtraField {
  /**
   * The uncompressed size of the entry.
   */
  uncompressedSize?: number;
  /**
   * The compressed size of the entry.
   */
  compressedSize?: number;
  /**
   * The offset of the local file header of the entry.
   */
  offset?: number;
  /**
   * The number of the disk where the entry data starts.
   */
  diskNumberStart?: number;
}
/**
 * Represents the NTFS extra field record of an entry (0x000a), storing the dates as Windows `FILETIME` values.
 * A date left unset by the tool that created the archive (`0` in 7-Zip, `2^63` in Java) is `undefined`, its raw
 * value is kept.
 */
export interface EntryExtraFieldNTFS extends EntryExtraField {
  /**
   * The last modification date.
   */
  lastModDate?: Date;
  /**
   * The last access date.
   */
  lastAccessDate?: Date;
  /**
   * The creation date.
   */
  creationDate?: Date;
  /**
   * The last modification date (raw), as a Windows `FILETIME` value.
   */
  rawLastModDate?: bigint;
  /**
   * The last access date (raw), as a Windows `FILETIME` value.
   */
  rawLastAccessDate?: bigint;
  /**
   * The creation date (raw), as a Windows `FILETIME` value.
   */
  rawCreationDate?: bigint;
}
/**
 * Represents the extended timestamp extra field record of an entry (0x5455), storing the dates as 32-bit Unix
 * times. The central directory record only carries the last modification date, the local file header carries
 * the dates selected by the flags of the extra field.
 */
export interface EntryExtraFieldExtendedTimestamp extends EntryExtraField {
  /**
   * The last modification date.
   */
  lastModDate?: Date;
  /**
   * The last access date.
   */
  lastAccessDate?: Date;
  /**
   * The creation date.
   */
  creationDate?: Date;
  /**
   * The last modification date (raw), as a 32-bit Unix time.
   */
  rawLastModDate?: number;
  /**
   * The last access date (raw), as a 32-bit Unix time.
   */
  rawLastAccessDate?: number;
  /**
   * The creation date (raw), as a 32-bit Unix time.
   */
  rawCreationDate?: number;
}
/**
 * Represents a Unix extra field record storing ownership: the Info-ZIP "new" Unix extra field (0x7875), read
 * into {@link EntryMetaData#extraFieldInfoZip}, or the Info-ZIP "old" Unix extra field (0x7855), read into
 * {@link EntryMetaData#extraFieldUnix}.
 */
export interface EntryExtraFieldUnix extends EntryExtraField {
  /**
   * The version of the extra field, only defined for the Info-ZIP "new" Unix extra field (0x7875).
   */
  version?: number;
  /**
   * The Unix user id.
   */
  uid?: number;
  /**
   * The Unix group id.
   */
  gid?: number;
}
/**
 * Represents the data descriptor record written after the content of an entry, when
 * {@link EntryBitFlag#dataDescriptor} is set.
 */
export interface LocalDataDescriptor {
  /**
   * `true` if the record is preceded by its optional signature.
   *
   * The signature is not part of the original format, it is a later convention writers are free to follow. It is
   * `false` when the record is read as starting at its first byte, see {@link LocalDataDescriptor#zip64} for how the
   * layout is chosen.
   */
  signature: boolean;
  /**
   * `true` if the sizes are stored as 8-byte values.
   *
   * Neither record tells the width reliably: the local file header is written before a streaming writer knows the
   * sizes, and the Zip64 extra field of the central directory record, written last, describes that record, not the
   * descriptor, so e.g. an entry placed past 4 GB can carry a Zip64 extra field in its central directory record for
   * its offset alone and a descriptor with 4-byte sizes. The record is therefore read with the layout, among the two
   * widths with and without the signature, whose sizes agree with the central directory, its CRC-32 too when the
   * central directory stores one and several layouts qualify; when none does, the width announced by the Zip64 extra
   * field of the local file header or of the central directory record is used, with the signature when the record
   * starts with one.
   */
  zip64: boolean;
  /**
   * The CRC-32 checksum stored in the record, which is allowed to differ from {@link EntryMetaData#crc32}.
   */
  crc32: number;
  /**
   * The compressed size stored in the record, which is allowed to differ from
   * {@link EntryMetaData#compressedSize}.
   */
  compressedSize: number;
  /**
   * The uncompressed size stored in the record, which is allowed to differ from
   * {@link EntryMetaData#uncompressedSize}.
   */
  uncompressedSize: number;
}

/**
 * Represents the local file header fields of an entry, read when getting the entry data.
 */
export interface LocalDirectory {
  /**
   * The "Version" field.
   */
  version: number;
  /**
   * `true` if the entry is encrypted.
   */
  encrypted: boolean;
  /**
   * The general purpose bit flag (raw).
   */
  rawBitFlag: number;
  /**
   * The general purpose bit flag.
   */
  bitFlag: EntryBitFlag;
  /**
   * The last modification date (raw).
   */
  rawLastModDate: number;
  /**
   * The last modification date.
   */
  lastModDate: Date;
  /**
   * The length of the filename in bytes.
   */
  filenameLength: number;
  /**
   * The length of the extra field in bytes.
   */
  extraFieldLength: number;
  /**
   * The byte offset of the entry data, i.e. {@link EntryMetaData#offset} plus the size of the local file header,
   * of the filename and of the extra field. It can be used with {@link Reader#createReadable} to read the stored
   * data directly, e.g. to serve ranged requests into an entry compressed with the `"store"` method.
   */
  dataOffset: number;
  /**
   * The extra field (raw).
   */
  rawExtraField: Uint8Array;
  /**
   * The extra field.
   */
  extraField?: Map<number, EntryExtraField>;
  /**
   * The filename of the entry stored in the local file header (raw), which is allowed to differ from
   * {@link EntryMetaData#rawFilename}.
   *
   * Only defined when the local filename has been read, i.e. when the {@link ZipReaderOptions#checkLocalFilename}
   * option is set to `true`, or is unset and either the {@link ZipReaderOptions#strictness} option is set to
   * `"strict"` or the {@link ZipReaderOptions#checkLocalDirectory} option is set to `true`. Setting
   * `checkLocalFilename` to `false` suppresses the read whatever the other two say, since reading it costs one
   * read the central directory does not need.
   */
  rawFilename?: Uint8Array;
  /**
   * The data descriptor record written after the content, when the entry has one.
   *
   * Only defined when the record has been read, i.e. when the {@link ZipReaderOptions#checkOverlappingEntry} or
   * the {@link ZipReaderOptions#checkOverlappingEntryOnly} option is set to `true`, since the sizes stored in the
   * central directory make it unnecessary to read it otherwise.
   */
  dataDescriptor?: LocalDataDescriptor;
  /**
   * The CRC-32 checksum of the content.
   */
  crc32?: number;
  /**
   * The signature (CRC32 checksum) of the content.
   *
   * @deprecated Use {@link LocalDirectory#crc32} instead.
   */
  signature?: number;
  /**
   * The compressed size of the content.
   */
  compressedSize?: number;
  /**
   * The uncompressed size of the content.
   */
  uncompressedSize?: number;
  /**
   * The compression method.
   */
  compressionMethod?: number;
  /**
   * The Zip64 extra field.
   */
  extraFieldZip64?: EntryExtraFieldZip64;
  /**
   * The AES extra field.
   */
  extraFieldAES?: EntryExtraFieldAES;
  /**
   * The NTFS extra field.
   */
  extraFieldNTFS?: EntryExtraFieldNTFS;
  /**
   * The Info-ZIP Unix type 2 extra field (0x7855). Its uid/gid are stored in the local file header only, the
   * central directory version carries no data and merely flags their presence. Its ids are used when the
   * header holds no New Unix extra field (0x7875).
   */
  extraFieldUnix?: EntryExtraFieldUnix;
  /**
   * The Info-ZIP New Unix extra field (0x7875), storing variable-length uid/gid in both headers. It takes
   * precedence over the type 2 extra field (0x7855) when a header carries both.
   */
  extraFieldInfoZip?: EntryExtraFieldUnix;
  /**
   * The Info-ZIP Unix type 1 extra field (0x5855).
   */
  extraFieldUnixType1?: EntryExtraFieldUnixDates;
  /**
   * The PKWARE Unix extra field (0x000d).
   */
  extraFieldPkwareUnix?: EntryExtraFieldUnixDates;
  /**
   * The extended timestamp extra field.
   */
  extraFieldExtendedTimestamp?: EntryExtraFieldExtendedTimestamp;
  /**
   * The Unicode path extra field.
   */
  extraFieldUnicodePath?: EntryExtraFieldUnicode;
  /**
   * The Unicode comment extra field.
   */
  extraFieldUnicodeComment?: EntryExtraFieldUnicode;
  /**
   * The USDZ extra field.
   */
  extraFieldUSDZ?: EntryExtraField;
}
/**
 * Represents an error raised while processing an archive or one of its entries, decorated with context.
 */
export interface EntryError extends Error {
  /**
   * `true` if the zip file is corrupted because the entry data could not be written entirely.
   *
   * @remarks
   * It is set on the error, so it is absent when the failure reason cannot carry it, i.e. when a
   * stream is aborted or cancelled with a value that is not an object, or with a frozen one.
   * {@link ZipWriter#hasCorruptedEntries} reports the same thing on the writer and is always set.
   */
  corruptedEntry?: boolean;
  /**
   * The number of bytes of the entry that reached the writer before the failure, set on the errors
   * raised when a compression or decompression stream fails, i.e. on a corrupt entry, an invalid
   * CRC32, a reader erroring mid-entry or an aborted signal.
   *
   * @remarks
   * It is the counterpart of {@link EntryError#corruptedEntry}: the first says the entry is
   * incomplete, this one says how much of it was written, counting the bytes the writer actually
   * received rather than the bytes the codec produced. Like `corruptedEntry` it is absent when the
   * failure reason cannot carry it, which does not affect the salvage described in
   * {@link ZipWriter#close}: zip.js tracks the size of a failed entry on its own, so the offsets of
   * the entries written afterwards stay correct whatever the reason a stream was aborted with.
   *
   * When a stream is aborted or cancelled, the reason the caller passed is what reaches the caller
   * back, unchanged and with its class and its own properties intact whether or not the codec ran in
   * a worker, and this property is set on that object. So aborting with an error of your own leaves
   * that error carrying an `outputSize` afterwards, and aborting with a value that cannot take a new
   * property, e.g. a frozen error or a value that is not an object, simply leaves it unannotated.
   */
  outputSize?: number;
  /**
   * The entry whose data overlaps the data of the entry being read, set on the
   * {@link ERR_OVERLAPPING_ENTRY} error raised by {@link ZipReaderOptions#checkOverlappingEntry}.
   * It is the only way to identify the other entry of the pair.
   */
  overlappingEntry?: Entry;
  /**
   * The ambiguity that was detected, set on the {@link ERR_AMBIGUOUS_ARCHIVE} error raised by
   * {@link GetEntriesOptions#strictness}. See {@link ERR_AMBIGUOUS_ARCHIVE} for the values it takes.
   */
  reason?: string;
  /**
   * The related {@link ZipEntry} (filesystem API), set with {@link EntryError#entryId} and
   * {@link EntryError#entryName} when the data of an entry cannot be read while exporting. The error
   * is the one the reader of the entry raised, rethrown with its `cause` intact, e.g. the codec error
   * behind {@link ERR_INVALID_COMPRESSED_DATA} for an entry imported from a corrupted zip file.
   */
  entry?: ZipEntry;
  /**
   * The id of the related {@link ZipEntry} (filesystem API).
   */
  entryId?: number;
  /**
   * The filename of the ZIP entry whose import failed, the name of the related {@link ZipEntry},
   * or the name of the related `FileSystemHandle` when importing
   * one (filesystem API), relative to the exported entry or to the parent of the handle. Set by the
   * export methods, {@link ZipDirectoryEntry#addFileSystemHandle} and
   * {@link ZipDirectoryEntry#exportFileSystemHandle}, which rethrow the original error rather than
   * wrapping it, so its `message` stays comparable to the exported `ERR_*` constants.
   */
  entryName?: string;
  /**
   * The other entries that also failed, when {@link ZipDirectoryEntry#exportFileSystemHandle} runs
   * with `concurrent` set to `true` and more than one entry fails (filesystem API). The error it is
   * set on is not repeated in the list, and failures raised deeper in the tree are flattened into
   * it, so the list holds every failure of the export except this one.
   */
  entryErrors?: EntryError[];
  /**
   * The names of the files {@link ZipDirectoryEntry#exportFileSystemHandle} finished writing before
   * it failed, relative to the exported entry (filesystem API). Directories are not listed. Every
   * other file of the export is either missing or empty, so this is the only way to tell a file the
   * export completed from one it created but never filled.
   */
  exportedEntryNames?: string[];
}
/**
 * Represents the metadata of an entry in a zip file (Core API).
 */
export interface EntryMetaData {
  /**
   * The byte offset of the entry.
   */
  offset: number;
  /**
   * The filename of the entry.
   */
  filename: string;
  /**
   * The filename of the entry (raw).
   */
  rawFilename: Uint8Array;
  /**
   * `true` if the filename is encoded in UTF-8.
   */
  filenameUTF8: boolean;
  /**
   * `true` if the entry is an executable file
   *
   * Always `false` when {@link EntryMetaData#symlink} is `true`: the permissions of a symbolic link
   * are not meaningful, Unix systems store them as `0o777`. Always `false` when
   * {@link DirectoryEntry#directory} is `true` too: the execute bits of a directory mean that it can be
   * searched, and every directory carries them; read {@link EntryMetaData#unixMode} for the bits themselves.
   */
  executable: boolean;
  /**
   * `true` if the entry is a symbolic link, i.e. if the Unix file type stored in
   * {@link EntryMetaData#externalFileAttributes} is `S_IFLNK` (`0o120000`).
   *
   * The target of the link is the content of the entry, stored as a path with no trailing NUL
   * character. It is read like any other entry, e.g. with `entry.getData(new TextWriter())`.
   *
   * The path is not validated: it can be absolute or escape the archive with `..` segments. It must
   * be checked before being used to resolve a file.
   *
   * There is no option to write a symbolic link. Set the file type in
   * {@link ZipWriterConstructorOptions#unixMode} instead, i.e. pass `0o120777` with the path of the
   * target as the content of the entry.
   */
  symlink: boolean;
  /**
   * `true` if the content of the entry is encrypted.
   */
  encrypted: boolean;
  /**
   * `true` if the content of the entry is encrypted with the ZipCrypto algorithm.
   */
  zipCrypto: boolean;
  /**
   * The size of the compressed data in bytes.
   */
  compressedSize: number;
  /**
   * The size of the decompressed data in bytes.
   */
  uncompressedSize: number;
  /**
   * The last modification date.
   */
  lastModDate: Date;
  /**
   * The last access date, read from the extra fields of the central directory record or, when it holds none, from
   * the extra fields of the local file header once the data of the entry has been read.
   */
  lastAccessDate?: Date;
  /**
   * The creation date, read from the extra fields of the central directory record or, when it holds none, from
   * the extra fields of the local file header once the data of the entry has been read.
   */
  creationDate?: Date;
  /**
   * The last modification date (raw), as the MS-DOS date and time stored in the header. Unlike
   * {@link EntryMetaData#lastModDate}, it is not replaced by the value of the extended timestamp or NTFS extra
   * field when one is present (the NTFS value wins over the extended timestamp one, being the finer of the two);
   * read {@link EntryMetaData#extraFieldNTFS} for the raw NTFS value.
   */
  rawLastModDate: number | bigint;
  /**
   * The last access date (raw), as the Windows `FILETIME` value stored in the NTFS extra field. Only defined
   * when that extra field is present.
   */
  rawLastAccessDate?: number | bigint;
  /**
   * The creation date (raw), as the Windows `FILETIME` value stored in the NTFS extra field. Only defined when
   * that extra field is present.
   */
  rawCreationDate?: number | bigint;
  /**
   * The comment of the entry.
   */
  comment: string;
  /**
   * The comment of the entry (raw).
   */
  rawComment: Uint8Array;
  /**
   * `true` if the comment is encoded in UTF-8.
   */
  commentUTF8: boolean;
  /**
   * The CRC-32 checksum of the content. It is `undefined` when the zip file does not store it, e.g. for entries
   * encrypted with AES in AE-2 format.
   */
  crc32?: number;
  /**
   * The signature (CRC32 checksum) of the content. It is `undefined` for entries encrypted with AES returned by
   * {@link ZipWriter#add}.
   *
   * @deprecated Use {@link EntryMetaData#crc32} instead.
   */
  signature?: number;
  /**
   * The extra field.
   */
  extraField?: Map<number, { type: number; data: Uint8Array }>;
  /**
   * The extra field (raw).
   */
  rawExtraField: Uint8Array;
  /**
   * `true` if the entry is using Zip64.
   */
  zip64: boolean;
  /**
   * The "Version" field.
   */
  version: number;
  /**
   * The "Version made by" field.
   */
  versionMadeBy: number;
  /**
   * `true` if `internalFileAttributes` and `externalFileAttributes` are compatible with MS-DOS format.
   */
  msDosCompatible: boolean;
  /**
   * Note (MS-DOS / Unix attributes):
   *
   * - The single source of truth for on-disk metadata is the 32-bit `externalFileAttributes` value stored in
   *   the ZIP headers. The upper 16 bits are commonly used for Unix `st_mode` (type/permissions/special bits)
   *   and the low 8 bits for MS-DOS attribute flags.
   *
   * - Writer vs Reader:
   *   - The writer composes `externalFileAttributes` from the provided options (`externalFileAttributes`,
   *     `unixMode`/special flags, `msdosAttributesRaw`/`msdosAttributes`). An explicitly provided
   *     `externalFileAttributes` value is written verbatim (including `0`) unless mode-affecting options
   *     are also set. `msdosAttributesRaw` and `msdosAttributes` replace its low byte, except the directory
   *     attribute (`0x10`), which is kept when it is set on a folder entry.
   *   - The reader decodes the stored `externalFileAttributes` and exposes convenience fields such as
   *     `msdosAttributesRaw`, `msdosAttributes`, `unixExternalUpper`, and `unixMode`.
   *
   * - Practical rule: treat `externalFileAttributes` as authoritative; other fields are conveniences derived
   *   from it. If you need a specific on-disk value, set `externalFileAttributes` explicitly.
   */
  /**
   * The MS-DOS attributes low byte (raw).
   * This is the low 8 bits of {@link EntryMetaData#externalFileAttributes} when present.
   */
  msdosAttributesRaw?: number;
  /**
   * The MS-DOS attribute flags exposed as booleans.
   */
  msdosAttributes?: {
    readOnly: boolean;
    hidden: boolean;
    system: boolean;
    directory: boolean;
    archive: boolean;
  };
  /**
   * Unix owner id when available.
   *
   * The value is read from the central directory. The Info-ZIP Unix extra fields type 1 (0x5855) and type 2
   * (0x7855) store the ids in the local file header only, so entries carrying just these fields leave the
   * property undefined until the data has been read, at which point it is filled in from
   * {@link EntryMetaData#localDirectory}. The Info-ZIP New Unix extra field (0x7875) and the PKWARE Unix
   * extra field (0x000d) store the ids in both headers and are unaffected.
   *
   * @remarks A value read from the central directory is never overwritten by the local file header, since the
   * type 2 field truncates the ids to 16 bits while the New Unix field does not.
   */
  uid?: number;
  /**
   * Unix group id when available.
   *
   * See {@link EntryMetaData#uid} for the fields storing the ids in the local file header only.
   */
  gid?: number;
  /**
   * Unix mode (st_mode) when available.
   */
  unixMode?: number;
  /**
   * `true` if the setuid bit is set on the entry.
   */
  setuid?: boolean;
  /**
   * `true` if the setgid bit is set on the entry.
   */
  setgid?: boolean;
  /**
   * `true` if the sticky bit is set on the entry.
   */
  sticky?: boolean;
  /**
   * The internal file attributes (raw).
   */
  internalFileAttributes: number;
  /**
   * The 32-bit `externalFileAttributes` field is the authoritative on-disk metadata for each entry.
   * - Upper 16 bits: Unix mode/type (e.g., permissions, file type)
   * - Low 8 bits: MS-DOS file attributes (e.g., directory, read-only)
   *
   * When writing, all provided options are merged into this field. When reading, convenience fields are decoded from it.
   * For most use cases, prefer the high-level options and fields; only advanced users need to manipulate the raw value directly.
   */
  externalFileAttributes: number;
  /**
   * The upper 16-bit portion of {@link EntryMetaData#externalFileAttributes} when it represents Unix mode bits.
   */
  unixExternalUpper?: number;
  /**
   * The number of the disk where the entry data starts.
   */
  diskNumberStart: number;
  /**
   * The compression method.
   */
  compressionMethod: number;
  /**
   * The general purpose bit flag (raw).
   */
  rawBitFlag?: number;
  /**
   * The general purpose bit flag.
   */
  bitFlag?: EntryBitFlag;
  /**
   * The length of the filename in bytes.
   */
  filenameLength?: number;
  /**
   * The length of the extra field in bytes.
   */
  extraFieldLength?: number;
  /**
   * The Zip64 extra field.
   */
  extraFieldZip64?: EntryExtraFieldZip64;
  /**
   * The AES extra field.
   */
  extraFieldAES?: EntryExtraFieldAES;
  /**
   * The NTFS extra field.
   */
  extraFieldNTFS?: EntryExtraFieldNTFS;
  /**
   * The Info-ZIP Unix type 2 extra field (0x7855). Its uid/gid are stored in the local file header only, the
   * central directory version carries no data and merely flags their presence. Its ids are used when the
   * header holds no New Unix extra field (0x7875).
   */
  extraFieldUnix?: EntryExtraFieldUnix;
  /**
   * The Info-ZIP New Unix extra field (0x7875), storing variable-length uid/gid in both headers. It takes
   * precedence over the type 2 extra field (0x7855) when a header carries both.
   */
  extraFieldInfoZip?: EntryExtraFieldUnix;
  /**
   * The Info-ZIP Unix type 1 extra field (0x5855).
   */
  extraFieldUnixType1?: EntryExtraFieldUnixDates;
  /**
   * The PKWARE Unix extra field (0x000d).
   */
  extraFieldPkwareUnix?: EntryExtraFieldUnixDates;
  /**
   * The extended timestamp extra field.
   */
  extraFieldExtendedTimestamp?: EntryExtraFieldExtendedTimestamp;
  /**
   * The Unicode path extra field.
   */
  extraFieldUnicodePath?: EntryExtraFieldUnicode;
  /**
   * The Unicode comment extra field.
   */
  extraFieldUnicodeComment?: EntryExtraFieldUnicode;
  /**
   * The USDZ extra field.
   */
  extraFieldUSDZ?: EntryExtraField;
  /**
   * The local file header fields, set when the entry data has been read.
   *
   * The local file header is the only place where the Info-ZIP Unix extra fields type 1 (0x5855) and type 2
   * (0x7855) store the uid/gid, so this is where they are read for entries carrying just these fields, e.g.
   * with `entry.localDirectory.extraFieldUnixType1.uid`. The values fill in {@link EntryMetaData#uid} and
   * {@link EntryMetaData#gid} only when the central directory gave none, see {@link EntryMetaData#uid}.
   */
  localDirectory?: LocalDirectory;
  /**
   * The non-fatal diagnostics deposited while reading the entry data, replaced every time the data is read.
   *
   * @remarks
   * The reasons deposited here relate to the local file header: {@link WARNING_MALFORMED_EXTRA_FIELD} when its
   * extra field data cannot be fully parsed, and — only when {@link ZipReaderOptions#checkLocalDirectory} is
   * disabled, e.g. with `strictness: "tolerant"` — the local file header mismatches the enabled check rejects
   * with {@link ERR_AMBIGUOUS_ARCHIVE}: {@link WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG},
   * {@link WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD} and
   * {@link WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES}, plus
   * {@link WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME} when
   * {@link ZipReaderOptions#checkLocalFilename} is enabled on its own, since disabling
   * {@link ZipReaderOptions#checkLocalDirectory} leaves the filename out of the comparison.
   * {@link WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES} is also deposited when the check is enabled, in the
   * two cases that only {@link ZipReaderOptions#strictness} set to `"strict"` rejects, and so is
   * {@link WARNING_MISSING_ENCRYPTION_HEADER} when an encrypted entry holds no data. The archive-level
   * warnings are deposited on {@link ZipReader#warnings} instead.
   */
  warnings?: ArchiveWarning[];
}

/**
 * Represents a non-fatal diagnostic deposited on {@link ZipReader#warnings}, {@link EntryMetaData#warnings} or
 * {@link ZipWriter#warnings}.
 */
export interface ArchiveWarning {
  /**
   * The reason of the warning, one of the exported `WARNING_*` constants.
   */
  reason: string;
  /**
   * The filename of the first entry the warning applies to, when it applies to an entry.
   */
  filename?: string;
}

/**
 * Represents a directory entry in a zip file (Core API).
 */
export interface DirectoryEntry extends EntryMetaData {
  /**
   * `true` if the entry is a directory.
   */
  directory: true;
}

/**
 * Represents a file entry in a zip file (Core API).
 */
export interface FileEntry extends EntryMetaData {
  /**
   * `false` if the entry is a file.
   */
  directory: false;
  /**
   * Returns the content of the entry
   *
   * @remarks
   * The sizes declared in the zip file are not verified before the content is read. When the zip file comes from an
   * untrusted source, check {@link EntryMetaData#uncompressedSize} against the limit your application accepts before
   * calling this method, and avoid extracting all the entries concurrently. This matters most with
   * {@link Uint8ArrayWriter}, which allocates its buffer from the declared size.
   *
   * @param writer The {@link Writer} instance used to write the content of the entry.
   * @param options The options.
   * @returns A promise resolving to the type to data associated to `writer`.
   */
  getData<Type>(
    writer:
      | Writer<Type>
      | WritableWriter
      | WritableStream
      | SplitDataWriterGenerator,
    options?: EntryGetDataCheckPasswordOptions
  ): Promise<Type>;
  /**
   * Retrieves the content of the entry as an `ArrayBuffer` instance
   *
   * @param options The options.
   * @returns A promise resolving to an `ArrayBuffer` instance.
   */
  arrayBuffer(options?: EntryGetDataOptions): Promise<ArrayBuffer>;
}

/**
 * Represents an entry with its data and metadata in a zip file (Core API).
 * This is a union type of {@link DirectoryEntry} and {@link FileEntry}.
 *
 * Before using getData, you should check if the entry is a file.
 *
 * @example
 *
 * ```ts
 * for await (const entry of reader.getEntriesGenerator()) {
 *   if (entry.directory) continue;
 *
 *   // entry is a FileEntry
 *   const plainTextData = await entry.getData(new TextWriter());
 *
 *   // Do something with the plainTextData
 * }
 * ```
 */
export type Entry = DirectoryEntry | FileEntry;

/**
 * Represents the options passed to {@link FileEntry#getData} and `{@link ZipFileEntry}.get*`.
 */
export interface EntryGetDataOptions
  extends EntryDataOnprogressOptions,
    ZipReaderOptions,
    WorkerConfiguration {}

/**
 * Represents the options passed to {@link FileEntry#getData} and `{@link ZipFileEntry}.get*`.
 */
export interface EntryGetDataCheckPasswordOptions extends EntryGetDataOptions {}

/**
 * Represents the options passed to `{@link ZipFileEntry}#get*()`.
 */
export interface ZipFileEntryGetDataOptions
  extends EntryGetDataOptions,
    PasswordCandidatesOptions {}

/**
 * Represents an instance used to create a zipped stream.
 *
 * @example
 * This example creates a zipped file called numbers.txt.zip containing the numbers 0 - 1000 each on their own line.
 * ```
 * const readable = ReadableStream.from((function* () {
 *   for (let i = 0; i < 1000; ++i)
 *     yield i + '\n'
 * })())
 *
 * readable
 *   .pipeThrough(new TextEncoderStream())
 *   .pipeThrough(new ZipWriterStream().transform('numbers.txt'))
 *   .pipeTo((await Deno.create('numbers.txt.zip')).writable)
 * ```
 *
 * @example
 * This example creates a zipped file called Archive.zip containing two files called numbers.txt and letters.txt
 * ```
 * const readable1 = ReadableStream.from((function* () {
 *   for (let i = 0; i < 1000; ++i)
 *     yield i + '\n'
 * })())
 * const readable2 = ReadableStream.from((function* () {
 *   const letters = 'abcdefghijklmnopqrstuvwxyz'.split('')
 *   while (letters.length)
 *     yield letters.shift() + '\n'
 * })())
 *
 * const zipper = new ZipWriterStream()
 * zipper.readable.pipeTo((await Deno.create('Archive.zip')).writable)
 * readable1.pipeThrough(new TextEncoderStream()).pipeTo(zipper.writable('numbers.txt'))
 * readable2.pipeThrough(new TextEncoderStream()).pipeTo(zipper.writable('letters.txt'))
 * zipper.close()
 * ```
 *
 * The streams piped into the instance must carry `Uint8Array` chunks: a stream of strings must go through a
 * `TextEncoderStream` first, as above.
 */
export class ZipWriterStream {
  /**
   * Creates the stream.
   *
   * @param options The options.
   */
  constructor(options?: ZipWriterConstructorOptions);

  /**
   * The readable stream.
   */
  readable: ReadableStream<Uint8Array>;

  /**
   * The ZipWriter property.
   */
  zipWriter: ZipWriter<unknown>;

  /**
   * Returns an object containing a readable and writable property for the .pipeThrough method
   *
   * @param path The name of the stream when unzipped. Paths must use forward slashes ("/") as
   * separator (see {@link ZipWriter#add}).
   * @returns An object containing readable and writable properties: the writable side accepts the `Uint8Array`
   * chunks of the entry, the readable side is the zipped stream, i.e. {@link ZipWriterStream#readable}.
   */
  transform(path: string): {
    readable: ReadableStream<Uint8Array>;
    writable: WritableStream<Uint8Array>;
  };

  /**
   * Returns a WritableStream for the .pipeTo method
   *
   * @param path The directory path of where the stream should exist in the zipped stream. Paths
   * must use forward slashes ("/") as separator (see {@link ZipWriter#add}).
   * @returns A WritableStream accepting the `Uint8Array` chunks of the entry.
   */
  writable(path: string): WritableStream<Uint8Array>;

  /**
   * Writes the entries directory, writes the global comment, and returns the content of the zipped file.
   *
   * @remarks
   * If an entry could not be written, this method aborts the zipped stream with the error — the
   * readable side of the stream fails instead of ending — and throws it. The `entryErrors` property
   * of the thrown error contains the errors of all the failed entries.
   *
   * @param comment The global comment of the zip file.
   * @param options The options.
   * @returns The content of the zip file.
   */
  close(
    comment?: Uint8Array,
    options?: ZipWriterCloseOptions
  ): Promise<unknown>;
}

/**
 * Represents an instance used to create a zip file.
 *
 * @example
 * Here is an example showing how to create a zip file containing a compressed text file:
 * ```
 * // use a BlobWriter to store with a ZipWriter the zip into a Blob object
 * const blobWriter = new zip.BlobWriter("application/zip");
 * const writer = new zip.ZipWriter(blobWriter);
 *
 * // use a TextReader to read the String to add
 * await writer.add("filename.txt", new zip.TextReader("test!"));
 *
 * // close the ZipReader
 * await writer.close();
 *
 * // get the zip file as a Blob
 * const blob = await blobWriter.getData();
 * ```
 */
export class ZipWriter<Type> {
  /**
   * Creates the {@link ZipWriter} instance
   *
   * @param writer The {@link Writer} instance where the zip content will be written.
   * @param options The options.
   */
  constructor(
    writer:
      | Writer<Type>
      | WritableWriter
      | WritableStream
      | SplitDataWriterGenerator,
    options?: ZipWriterConstructorOptions
  );
  /**
   * `true` if the zip contains at least one entry that has been partially written.
   */
  readonly hasCorruptedEntries?: boolean;
  /**
   * The non-fatal diagnostics deposited while writing the entries, accumulated over the life of the instance.
   *
   * @remarks
   * A warning reports an adjustment the writer made silently rather than failing, so what it produced is not
   * what was asked for: {@link WARNING_COMPRESSION_UNAVAILABLE} when no deflate codec is available and the
   * entries are stored instead, and {@link WARNING_CLAMPED_LAST_MODIFICATION_DATE} when a date outside the
   * MS-DOS range is written and no extra field carries the original value.
   *
   * Each reason is deposited once, with the filename of the first entry it applied to, so an archive whose
   * entries are all affected reports one warning rather than one per entry. Read it after the entries have been
   * added; {@link ZipWriter#close} deposits none of its own.
   */
  warnings?: ArchiveWarning[];

  /**
   * Adds the entries of an existing zip file into the current zip. Call it between calls to
   * {@link ZipWriter#add} or repeatedly to merge several zip files before finalization.
   *
   * @remarks
   * The data of the zip file is copied, its central directory is rebuilt and its entries are relocated to
   * the positions they get in the output. The disks of a split zip file passed as input are therefore unrelated to
   * the disks of the output, which is a single zip file unless the writer is a split zip file writer. In that case,
   * the bytes before the first entry (e.g. a self-extracting stub) are copied after the split zip file signature of
   * the first disk, where no system runs them; use the {@link ZipWriterAppendZipOptions#filter} option to drop them. The data of
   * the entries is copied as-is; in particular, the constraints set by {@link ZipWriterConstructorOptions#usdz}
   * are not applied to the copied entries. The comment and the digital signature of the zip file are not copied,
   * since its central directory is rebuilt: pass them to {@link ZipWriter#close}.
   *
   * Pending {@link ZipWriter#add} calls are completed before the data is copied. add() calls made while the
   * `filter` option runs are written before the copied entries, and add() calls made once the copy has started
   * are written after it. If an entry of the zip file has the same
   * filename as an entry of the current zip, the method throws with the `ERR_DUPLICATED_NAME` error
   * message and leaves the current zip unchanged; call {@link ZipWriter#remove} beforehand to resolve
   * the conflicts. The same error is thrown when two entries of the zip file share a filename, since a
   * `ZipWriter` holds one entry per filename: use the {@link ZipWriterAppendZipOptions#filter} option to
   * keep one of them. The entries passed to `filter` are not modified by the copy. An entry whose sizes or
   * offset are unusable because its Zip64 extra field is missing (see
   * {@link WARNING_MISSING_ZIP64_EXTRA_FIELD}) cannot be copied: the method throws
   * {@link ERR_EXTRAFIELD_ZIP64_NOT_FOUND} and leaves the current zip unchanged, unless the
   * {@link ZipWriterAppendZipOptions#filter} option leaves the entry out.
   *
   * The returned promise can safely be left un-awaited: {@link ZipWriter#close} waits for the copy
   * and throws its error if it was not caught.
   *
   * With the {@link ZipWriterAppendZipOptions#filter} option, only the entries the function keeps are copied.
   * Combined with {@link ZipWriter#add}, this edits an existing zip file into a new one without decompressing
   * its data: the entries to keep are copied as-is, the entries to delete or replace are left out, and the
   * replacements and additions are added afterwards.
   *
   * @param reader The {@link Reader} instance used to read the content of the zip file.
   * @param options The options.
   * @returns A promise resolving when the zip file has been added.
   */
  appendZip<ReaderType>(
    reader:
      | Reader<ReaderType>
      | ReadableReader
      | ReadableStream
      | Reader<unknown>[]
      | ReadableReader[]
      | ReadableStream[],
    options?: ZipWriterAppendZipOptions
  ): Promise<void>;

  /**
   * Adds an existing zip file at the beginning of the current zip. This method
   * cannot be called after the first call to {@link ZipWriter#add}.
   *
   * @deprecated Use {@link ZipWriter#appendZip} instead, which is equivalent when the zip file is
   * empty and can also be called after entries have been added.
   *
   * @param reader The {@link Reader} instance used to read the content of the zip file.
   * @returns A promise resolving when the zip file has been added.
   */
  prependZip<ReaderType>(
    reader:
      | Reader<ReaderType>
      | ReadableReader
      | ReadableStream
      | Reader<unknown>[]
      | ReadableReader[]
      | ReadableStream[]
  ): Promise<void>;

  /**
   * Adds an entry into the zip file
   *
   * @remarks
   * The returned promise can safely be left un-awaited: {@link ZipWriter#close} waits for the entry
   * and throws its error if it was not caught.
   *
   * @param filename The filename of the entry. Paths must use forward slashes ("/") as separator,
   * as required by section 4.4.17.1 of the zip specification. The value is stored as-is; in
   * particular, Windows path separators ("\\") are not converted and become part of the filename,
   * which is interpreted inconsistently by zip tools, and leading or trailing whitespace is
   * preserved, which Windows filesystems cannot represent at the end of a name.
   * @param reader The {@link Reader} instance used to read the content of the entry. It can be
   * omitted, or passed as `undefined` or `null`, to write an entry with no content: a directory, or
   * an empty file. The two spellings are equivalent; `null` is the convenient one when the value
   * comes from a conditional expression, as in a loop copying entries where directories have no data.
   * @param options The options.
   * @returns A promise resolving to an {@link EntryMetaData} instance.
   */
  add<ReaderType>(
    filename: string,
    reader?:
      | Reader<ReaderType>
      | ReadableReader
      | ReadableStream
      | Reader<unknown>[]
      | ReadableReader[]
      | ReadableStream[]
      | null,
    options?: ZipWriterAddDataOptions
  ): Promise<EntryMetaData>;

  /**
   * Removes an entry from the central directory that will be written for the zip file. The entry
   * data itself cannot be removed because it has already been streamed to the output.
   *
   * @param entry The entry to remove. This can be an {@link Entry} instance, the {@link EntryMetaData} returned by
   * {@link ZipWriter#add} or passed to the `filter` option of {@link ZipWriter#appendZip}, or the filename of the entry.
   * @returns `true` if the entry has been removed, `false` otherwise.
   */
  remove(entry: EntryMetaData | string): boolean;

  /**
   * Writes the entries directory, writes the global comment, and returns the content of the zip file
   *
   * @remarks
   * The global comment is passed as raw bytes and the comment of an entry
   * ({@link ZipWriterAddDataOptions#comment}) as a string on purpose, see {@link ZipReader#comment}.
   *
   * If {@link ZipWriter#add} or {@link ZipWriter#appendZip} calls failed and their rejection was
   * never handled — e.g. the returned promise was not awaited — this method throws the first of
   * these errors instead of finalizing the zip file. The `entryErrors` property of the thrown error
   * contains all of them. Errors already caught by the caller do not resurface here, so entries can
   * still be skipped by awaiting {@link ZipWriter#add} and catching the error. Throwing the errors
   * counts as reporting them: catching the error of this method and calling it again finalizes the
   * zip file without the failed entries.
   *
   * While waiting for pending entries, the writer still accepts new entries. Once it starts preparing
   * the central directory, {@link ZipWriter#remove} returns `false` and {@link ZipWriter#add} and
   * {@link ZipWriter#appendZip} reject with {@link ERR_ZIP_WRITER_CLOSED}.
   *
   * If preparation fails, e.g. because {@link ZipWriterCloseOptions#signCentralDirectory} throws,
   * the writer accepts entries again and closing can be retried. Once directory output starts,
   * concurrent and later calls share the same result, including any error writing or closing the destination.
   *
   * @param comment The global comment of the zip file.
   * @param options The options.
   * @returns The content of the zip file.
   */
  close(comment?: Uint8Array, options?: ZipWriterCloseOptions): Promise<Type>;
  /**
   * Calls {@link ZipWriter#close}, making the instance usable with `await using`
   *
   * @remarks
   * The zip file is therefore finalized when the block is left, including when it is left by an
   * error: the entries written until then are readable, like the ones a salvaging
   * {@link ZipWriter#close} keeps. Closing the instance explicitly to collect its content stays the
   * common case, and the disposal that follows does nothing.
   *
   * The method is only defined when the runtime provides `Symbol.asyncDispose`. Its declaration is
   * ignored by TypeScript versions that do not declare the symbol either, i.e. before 5.2 or without
   * the `esnext.disposable` library, so that the declarations of the library keep compiling there.
   */
  // @ts-ignore Symbol.asyncDispose is declared from TypeScript 5.2 with the esnext.disposable library
  [Symbol.asyncDispose](): Promise<void>;
}

/**
 * Represents the options passed to {@link ZipWriter#add}.
 */
export interface ZipWriterAddDataOptions
  extends ZipWriterConstructorOptions,
    EntryDataOnprogressOptions,
    WorkerConfiguration {
  /**
   * `true` if the entry is a directory.
   *
   * @defaultValue false
   */
  directory?: boolean;
  /**
   * `true` if the entry is an executable file.
   *
   * @defaultValue false
   */
  executable?: boolean;
  /**
   * The comment of the entry.
   *
   * @remarks
   * It is a string, unlike the global comment passed to {@link ZipWriter#close}, because the encoding of
   * the comment of an entry is recorded in the header by the general purpose bit 11 (see Appendix D -
   * Language Encoding (EFS)), set by {@link ZipWriterConstructorOptions#useUnicodeFileNames}. Passing raw
   * bytes here throws {@link ERR_INVALID_ENTRY_COMMENT_TYPE} instead of writing their textual
   * representation.
   */
  comment?: string;
  /**
   * The extra field of the entry, written in the local file header and the central directory.
   */
  extraField?: Map<number, Uint8Array>;
  /**
   * The extra field of the entry written only in the local file header.
   */
  localExtraField?: Map<number, Uint8Array>;
  /**
   * The extra field of the entry written only in the central directory record.
   */
  centralExtraField?: Map<number, Uint8Array>;
  /**
   * The uncompressed size of the entry. It is required when the {@link ZipWriterConstructorOptions#passThrough} option is set to
   * `true` or to `"compressed"`, since the size cannot be derived from data which is not decompressed.
   *
   * @remarks
   * Without `passThrough`, it is read only when the reader has no `size`, e.g. a `ReadableStream`, and it then stands for the
   * size the reader is expected to have: the entry is laid out like one read from a reader of that size, so it is not written in
   * Zip64 format below 4 GB and, with {@link ZipWriterConstructorOptions#bufferedWrite}, it needs no data descriptor. The sizes
   * written in the entry are the ones measured while writing it, so a wrong value is harmless unless the data crosses 4 GB, which
   * throws {@link ERR_UNSUPPORTED_FORMAT}. A value which is not a non-negative integer throws
   * {@link ERR_INVALID_UNCOMPRESSED_SIZE_OPTION}.
   */
  uncompressedSize?: number;
  /**
   * The CRC-32 checksum of the content. This option is ignored if the {@link ZipWriterConstructorOptions#passThrough} option is unset
   * or `false`, and it is the caller's to supply otherwise, since the checksum cannot be computed from data which is not decompressed.
   *
   * When the entry is AES-encrypted, this option is only stored when the encryption stage is passed through too, i.e. when
   * {@link ZipWriterConstructorOptions#passThrough} is set to `true` and the data is copied verbatim from an archive which already
   * published the checksum (see {@link ZipWriterConstructorOptions#encrypted}). The entry is then marked as AE-1. When the option is
   * set to `"compressed"` the writer performs the encryption itself, so storing the checksum of the content would disclose what that
   * encryption hides: the option is ignored, the entry is marked as AE-2 and the checksum fields are set to 0. See the remarks of
   * {@link ZipWriterConstructorOptions#password}.
   */
  crc32?: number;
  /**
   * The signature (CRC32 checksum) of the content. This option is ignored if the {@link ZipWriterConstructorOptions#passThrough} option
   * is unset or `false`.
   *
   * @deprecated Use {@link ZipWriterAddDataOptions#crc32} instead.
   */
  signature?: number;
  /**
   * The entry the data comes from, e.g. one returned by {@link ZipReader#getEntries}, used as a source of default values for the
   * options describing it.
   *
   * @remarks
   * Copying an entry from one zip file into another needs about ten options forwarded, and forwarding a subset of them corrupts the
   * copy silently rather than throwing: the writer cannot tell that {@link EntryMetaData#compressionMethod} describes data it is
   * about to store verbatim. This option hands it the entry instead, and the options describing that entry are read from it.
   *
   * {@link EntryMetaData#externalFileAttributes}, {@link EntryMetaData#versionMadeBy}, {@link EntryMetaData#comment},
   * {@link EntryMetaData#lastModDate}, {@link EntryMetaData#creationDate}, {@link EntryMetaData#lastAccessDate},
   * {@link EntryMetaData#internalFileAttributes}, {@link DirectoryEntry#directory}, {@link EntryMetaData#uid},
   * {@link EntryMetaData#gid} and the extra fields of the entry which zip.js does not interpret itself are always read from it.
   *
   * {@link ZipWriterAddDataOptions#uncompressedSize}, {@link ZipWriterAddDataOptions#crc32},
   * {@link EntryMetaData#compressionMethod}, {@link ZipWriterConstructorOptions#dataDescriptor} and
   * {@link ZipWriterConstructorOptions#rawLastModDate} are read from it as well when the
   * {@link ZipWriterConstructorOptions#passThrough} option is set, since the data is then stored as it is read.
   * {@link ZipWriterConstructorOptions#encrypted}, {@link ZipWriterConstructorOptions#zipCrypto} and
   * {@link ZipWriterConstructorOptions#encryptionStrength} are only read from it when that option is set to `true`, i.e. when the
   * encryption stage is passed through too: with `"compressed"` the writer performs the encryption itself and the scheme is the
   * caller's to choose, so carrying the scheme of the source over would rekey an entry into the very scheme it was read from.
   *
   * Every value read from the entry is a default against the options of the same {@link ZipWriter#add} call: an option written
   * next to it wins, unless it is `undefined`, which is the same as not writing it. Against the options the {@link ZipWriter}
   * was constructed with the precedence is the other way round, since
   * the values read from the entry are merged into the options of the call, so a date pinned on the writer does not normalize a
   * copied entry. Note that {@link ZipDirectoryEntry#exportZip} resolves the same conflict the opposite way, an export option
   * overriding the metadata of an imported entry. The filename is not one of these values, it stays the
   * first argument of {@link ZipWriter#add}, so an entry can be copied under another name.
   *
   * {@link ZipWriterConstructorOptions#encrypted} is one of the values read from the entry, so copying an encrypted entry with
   * `passThrough` set to `true` takes the branch documented on that option: the ciphertext is written as-is and keeps the
   * password it was encrypted with, while a {@link ZipWriterConstructorOptions#password} in scope encrypts the other entries
   * only. Re-keying an entry is what `passThrough` set to `"compressed"` is for, since the encryption stage runs there.
   *
   * A value which is not an object throws an {@link ERR_INVALID_ENTRY} error, and changing the
   * {@link ZipWriterConstructorOptions#lastModDate} or the {@link ZipWriterConstructorOptions#rawLastModDate} of an
   * entry encrypted with ZipCrypto throws an {@link ERR_ZIP_CRYPTO_LAST_MOD_DATE} error when the encryption stage is
   * passed through as well, i.e. when {@link ZipWriterConstructorOptions#passThrough} is `true` rather than
   * `"compressed"`. Under `"compressed"` the entry is encrypted again, or not encrypted at all, so the date is free to
   * change. See the remarks of that option. For the same reason, the {@link ZipWriterConstructorOptions#dataDescriptor}
   * option is ignored when an entry encrypted with ZipCrypto is copied with `passThrough` set to `true`: the copy uses a
   * data descriptor only if the source does.
   */
  entry?: Entry;
}

/**
 * Represents the options passed to  {@link ZipWriter#close}.
 */
/**
 * Represents the options passed to {@link ZipWriter#appendZip}.
 */
export interface ZipWriterAppendZipOptions {
  /**
   * Selects the entries of the zip file to copy: the function is called once per entry, in the order of the
   * central directory, and the entry is copied when it returns (or resolves to) `true`. The function can read
   * the data of the entry with {@link FileEntry#getData} to decide: every call completes before any data is copied.
   *
   * The second argument is the entry of the current zip which has the same filename, as {@link ZipWriter#add}
   * or a previous call to {@link ZipWriter#appendZip} left it, or `undefined` when there is none. It is the way to
   * apply a duplicate filename policy, since keeping both entries throws `ERR_DUPLICATED_NAME`: return
   * `!existingEntry` to keep the entry of the current zip, call {@link ZipWriter#remove} with `existingEntry` and
   * return `true` to replace it, or compare `crc32`, `uncompressedSize` or `lastModDate` to decide. An entry
   * being added concurrently by a pending {@link ZipWriter#add} call is not passed.
   *
   * @remarks
   * When the option is set, the data of the zip file is copied entry by entry and the entries left out leave no
   * bytes behind in the output, unlike {@link ZipWriter#remove}, which drops an entry from the central directory
   * after its data has been written. The bytes of the zip file outside the entries kept are not copied either:
   * a self-extracting stub, the data of entries removed earlier and the padding between entries, so a zip file
   * aligned with {@link ZipWriterConstructorOptions#usdz} is not aligned any more once filtered. Without the
   * option, the data of the zip file is copied as a whole. The duplicate filename check applies to the entries
   * kept only, so an entry can be replaced by leaving it out and adding its replacement with {@link ZipWriter#add}.
   *
   * An entry is copied from its local file header to the end of its data or, when it has one, of its data
   * descriptor, whose layout is read back from the zip file; when no layout matches, the entry is copied up to
   * the next entry or to the central directory. Before anything is written, each kept entry is checked to start
   * with a local file header and to end before the next entry or the central directory; otherwise the method
   * throws {@link ERR_LOCAL_FILE_HEADER_NOT_FOUND} or {@link ERR_OVERLAPPING_ENTRY} and leaves the current zip
   * unchanged. The same checks apply when the output is a split zip file, whose entries are copied one by one
   * as well.
   *
   * @param entry The entry read from the zip file.
   * @param existingEntry The entry of the current zip with the same filename, if any.
   * @returns `true` to copy the entry.
   */
  filter?: (entry: Entry, existingEntry?: EntryMetaData) => boolean | Promise<boolean>;
  /**
   * The options of the {@link ZipReader} which reads the zip file.
   *
   * @remarks
   * The zip file is read with the default options otherwise, so a zip file which a `ZipReader` rejects by default
   * cannot be appended as-is: set {@link ZipReaderConstructorOptions#filenameValidation} or
   * {@link ZipReaderConstructorOptions#strictness} here to copy the entries of a zip file holding unsafe or
   * unusual filenames, {@link ZipReaderConstructorOptions#filenameEncoding} to decode the filenames the
   * duplicate check and the `filter` option see, and {@link ZipReaderConstructorOptions#password} to let
   * `filter` read the data of encrypted entries with {@link FileEntry#getData}. The bytes of the entries are copied
   * as-is whatever the options are. The filter sees the normalized filename. Duplicate checks,
   * the filter's second argument and {@link ZipWriter#remove} use the decoded filename before
   * {@link GetEntriesOptions#normalizeFilename} runs, since those bytes are copied unchanged.
   * The reader's signal also cancels buffering of streamed input.
   *
   * The local file headers of the copied entries are compared with the central directory only when
   * {@link ZipReaderConstructorOptions#strictness} is `"strict"`: the method then throws
   * {@link ERR_AMBIGUOUS_ARCHIVE} if they disagree and leaves the current zip unchanged. Otherwise, such an entry is
   * copied although {@link FileEntry#getData} may reject it. To check it, call {@link FileEntry#getData} in `filter`
   * with {@link ZipReaderOptions#checkOverlappingEntryOnly} set to `true`.
   *
   * A value which is neither an object nor unset throws an {@link ERR_INVALID_READER_OPTIONS} error.
   */
  readerOptions?: ZipReaderConstructorOptions;
}

/**
 * Represents the options passed to {@link ZipWriter#close} and {@link ZipWriterStream#close}.
 */
export interface ZipWriterCloseOptions extends EntryOnprogressOptions {
  /**
   * `true` to use Zip64 to write the entries directory.
   *
   * Zip64 is also used when the directory does not fit in the standard record, or when an entry is stored with Zip64.
   * It is used as well when the last entry of the directory, e.g. its comment, ends with data that other tools would
   * read as a Zip64 record. Closing the zip file then throws {@link ERR_UNSUPPORTED_FORMAT} if the option is set to
   * `false`. An empty directory is written with Zip64 as well when it follows the data of removed entries.
   *
   * @defaultValue false
   */
  zip64?: boolean;
  /**
   * `true` to prevent closing of {@link WritableWriter#writable}.
   *
   * @defaultValue false
   */
  preventClose?: boolean;
  /**
   * The function called for signing the central directory. The returned data (e.g. a PKCS#7 signature computed
   * over the central directory records) is stored in a digital signature record written between the central
   * directory and the end of central directory record, and exposed by {@link ZipReader#digitalSignature} when
   * reading the zip file. It must not exceed 64KB, otherwise an {@link ERR_INVALID_SIGNATURE_DATA} error is
   * thrown. zip.js stores the data as-is and does not implement the signature computation itself.
   *
   * @param directory The raw data of the central directory records.
   * @returns The data of the digital signature record.
   */
  signCentralDirectory?(
    directory: Uint8Array
  ): Uint8Array | PromiseLike<Uint8Array>;
}

/**
 * Represents options passed to the constructor of {@link ZipWriter}, {@link ZipWriter#add} and `{@link ZipDirectoryEntry}#export*`.
 */
export interface ZipWriterConstructorOptions extends WorkerConfiguration {
  /**
   * `true` to use Zip64 to store the entry.
   *
   * `zip64` is automatically set to `true` when necessary (e.g. compressed data larger than 4GB or with unknown size).
   * An entry of unknown size is stored with Zip64 in its local header, because the size of the data descriptor must be
   * chosen before writing the data. Its central directory record drops Zip64 when the actual sizes fit in 32 bits.
   *
   * @defaultValue false
   */
  zip64?: boolean;
  /**
   * `true` to prevent closing of {@link WritableWriter#writable}.
   *
   * @defaultValue false
   */
  preventClose?: boolean;
  /**
   * The level of compression.
   *
   * The minimum value is 0 and means that no compression is applied. The maximum value is 9.
   *
   * The native API `CompressionStream` does not support compression levels. Any value other than 6,
   * its de facto level, disables `useCompressionStream` and compresses the data with the embedded
   * implementation instead. Note that the compressed data produced at a given level can still vary
   * between platforms. Set `useCompressionStream` to `false` to get deterministic output across
   * platforms.
   *
   * When no deflate implementation is available at all, i.e. the environment provides no usable
   * `CompressionStream` and the embedded implementation cannot be loaded, the entry is stored
   * instead of being compressed rather than failing. The fallback is reported twice: the
   * {@link EntryMetaData#compressionMethod} of the entry returned by {@link ZipWriter#add} is `0`,
   * and {@link WARNING_COMPRESSION_UNAVAILABLE} is deposited on {@link ZipWriter#warnings}.
   *
   * When the {@link ZipWriterConstructorOptions#passThrough} option passes the compression stage through,
   * nothing is compressed and this option declares the level bits of the general purpose bit flag instead,
   * see the remarks of that option.
   *
   * @defaultValue 6
   */
  level?: number;
  /**
   * `true` to write entry data in a buffer before appending it to the zip file.
   *
   * `bufferedWrite` is automatically set to `true` when compressing more than one entry in parallel.
   *
   * @defaultValue false
   */
  bufferedWrite?: boolean;
  /**
   * An async factory function that returns a `TransformStream`-like object (`{ writable, readable }`) used as a temporary buffer when entries are written in parallel.
   *
   * When provided, this replaces the default in-memory `TransformStream` buffer, allowing data to be stored externally (e.g. filesystem, OPFS, network).
   * The `writable` side receives compressed entry data. The `readable` side is consumed when the entry is replayed into the final zip stream.
   * The optional `dispose` method is called once the entry has been processed (on success, error, or abort) so a resource-backed buffer can release its resource.
   *
   * See {@link createOPFSTempStream} for a ready-made OPFS-backed implementation, {@link createSyncAccessHandleTempStream} for a faster worker-only variant, and {@link createBlobTempStream} for a `Blob`-backed one.
   *
   * @remarks The `readable` side is consumed only once the `writable` side has been closed, since the local
   * header written before it holds the size and the CRC-32 of the entry. The object must therefore be able to
   * hold a whole entry, either by buffering it like the default
   * `new TransformStream(undefined, undefined, { highWaterMark: Infinity })` does, or by draining it like the
   * three implementations above do. A factory returning `new TransformStream()` deadlocks instead, its default
   * queuing strategy holding a single chunk.
   */
  createTempStream?: () => TempStream | Promise<TempStream>;
  /**
   * `true` to keep the order of the entry physically in the zip file.
   *
   * @remarks
   * The entries are then written one after another, but concurrent calls to {@link ZipWriter#add} still compress
   * concurrently: one entry is written directly into the zip file while the others are buffered until it is their
   * turn, i.e. {@link ZipWriterConstructorOptions#bufferedWrite} is set automatically for them.
   *
   * @defaultValue true
   */
  keepOrder?: boolean;
  /**
   * The password used to encrypt the content of the entry. It is encoded in UTF-8.
   *
   * @remarks
   * With {@link ZipWriterConstructorOptions#zipCrypto}, some tools expect another encoding, e.g. 7-Zip on Windows uses
   * the ANSI code page of the system. Use an ASCII password, or set {@link ZipWriterConstructorOptions#rawPassword} to
   * the bytes these tools expect.
   *
   * When a password is set and the {@link ZipWriterConstructorOptions#zipCrypto} option is not set to `true`, the
   * entry is encrypted in AES AE-2 format: the CRC-32 checksum of the content is stored as `0` so that the zip
   * file reveals no information about the encrypted content. A stored checksum would allow an attacker to verify
   * guessed content without knowing the password. The integrity of the data is guaranteed by the authentication
   * code instead.
   */
  password?: string;
  /**
   * The password used to encrypt the content of the entry (raw).
   */
  rawPassword?: Uint8Array;
  /**
   * The encryption strength (AES):
   * - 1: 128-bit encryption key
   * - 2: 192-bit encryption key
   * - 3: 256-bit encryption key
   *
   * @defaultValue 3
   */
  encryptionStrength?: 1 | 2 | 3;
  /**
   * The `AbortSignal` instance used to cancel the compression.
   *
   * A signal already aborted when the operation starts rejects it with {@link ERR_ABORTED} as the
   * reason of the `AbortError`, or with `signal.reason` when it is set, without relying on the
   * `signal` option of `pipeTo` that the oldest supported engines ignore. A signal aborted while the
   * entry is being added rejects the operation as well, whether its content is still being read or
   * its compressed data still being written; on those engines, the data is written to the end before
   * the operation is rejected. An entry waiting for its turn or for the previous entries to be written is
   * rejected without waiting any longer, and the other entries are written normally.
   */
  signal?: AbortSignal;
  /**
   * The last modification date.
   *
   * @remarks
   * This option and the two below must be `Date` instances: a timestamp expressed in milliseconds, e.g.
   * {@link File#lastModified}, and an invalid `Date` are both rejected with {@link ERR_INVALID_DATE}. An
   * invalid `Date` used to be written as an entry carrying no timestamp at all.
   *
   * @defaultValue The current date.
   */
  lastModDate?: Date;
  /**
   * The last modification date, as its raw 32-bit MS-DOS date and time value.
   *
   * @remarks
   * The value is written verbatim into the local and central directory headers and takes precedence over
   * {@link ZipWriterConstructorOptions#lastModDate}, which still fills the extended timestamp and NTFS extra
   * fields. The filesystem API sets it when exporting entries with {@link ZipReaderOptions#passThrough} set in
   * {@link ZipDirectoryEntryExportOptions#readerOptions}, so that the entries copied as-is keep the exact date
   * and time of the source zip file.
   */
  rawLastModDate?: number;
  /**
   * The last access date.
   *
   * This option is ignored if the {@link ZipWriterConstructorOptions#extendedTimestamp} option is set to `false`.
   *
   * Unlike {@link ZipWriterConstructorOptions#lastModDate}, it has no default: the date is written only when the
   * option is set, so that the entries do not carry a meaningless access time.
   */
  lastAccessDate?: Date;
  /**
   * The creation date.
   *
   * This option is ignored if the {@link ZipWriterConstructorOptions#extendedTimestamp} option is set to `false`.
   *
   * Unlike {@link ZipWriterConstructorOptions#lastModDate}, it has no default: the date is written only when the
   * option is set, so that the entries do not carry a meaningless creation time.
   */
  creationDate?: Date;
  /**
   * `true` to store extended timestamp extra fields.
   *
   * When set to `false`, the maximum last modification date cannot exceed December 31, 2107 and the maximum accuracy is 2 seconds, dates being truncated to the whole second and odd seconds rounded up to the next even second.
   *
   * @remarks Some zip-based formats forbid any extra field on a specific entry, which the default value of this
   * option would write. OpenDocument requires its `mimetype` entry to come first, to be stored without compression
   * and to carry no extra field, so a conformant ODF package needs both this option set to `false` and
   * {@link ZipWriterConstructorOptions#level} set to `0` on that entry. EPUB asks for the same pair: OCF states
   * that the `mimetype` file must not be compressed or encrypted and that there must not be an extra field in its
   * ZIP header, which is what pins the byte offset of `application/epub+zip` so a reader can sniff the format
   * without parsing the archive, and epubcheck reports an extra field there as an error.
   *
   * @defaultValue true
   */
  extendedTimestamp?: boolean;
  /**
   * `true` to always store the NTFS extra field, `false` to never store it.
   *
   * By default, the NTFS extra field is stored only when it preserves information the extended timestamp extra field cannot
   * represent: a last modification date outside its supported range, explicit {@link ZipWriterConstructorOptions#lastAccessDate}
   * or {@link ZipWriterConstructorOptions#creationDate} values, or the milliseconds of the last modification date of a copied
   * entry (see {@link ZipWriterAddDataOptions#entry}). The milliseconds of any other last modification date are not stored.
   *
   * The field always holds three dates: the last access and creation dates are stored as unset when they are not passed.
   *
   * This option is ignored if the {@link ZipWriterConstructorOptions#extendedTimestamp} option is set to `false`.
   */
  ntfsTimestamp?: boolean;
  /**
   * `true` to use the ZipCrypto algorithm to encrypt the content of the entry. Setting it to `true` will also
   * set the {@link ZipWriterConstructorOptions#dataDescriptor} to `true`.
   *
   * It is not recommended to set `zipCrypto` to `true` because the ZipCrypto encryption can be easily broken.
   *
   * @defaultValue false
   */
  zipCrypto?: boolean;
  /**
   * The "Version" field, i.e. the minimum version needed to extract the entry.
   *
   * @defaultValue the minimum version required by the features of the entry: 10 for entries stored without
   * compression or encryption, 20 for deflated, folder or ZipCrypto-encrypted entries, raised to 45 for Zip64
   * entries and 51 for AES-encrypted entries. When an entry is copied with the
   * {@link ZipWriterConstructorOptions#passThrough} option, the default value is the version of the source entry,
   * unless its encryption is removed or replaced.
   */
  version?: number;
  /**
   * The "Version made by" field, whose upper byte is the platform and lower byte the version of the
   * specification.
   *
   * The platform is not taken from the value passed here. It is forced to Unix (`3`) when the entry carries Unix
   * metadata, i.e. when {@link ZipWriterConstructorOptions#uid}, {@link ZipWriterConstructorOptions#gid},
   * {@link ZipWriterConstructorOptions#unixMode} or {@link ZipWriterConstructorOptions#unixExtraFieldType} is set,
   * since Unix mode bits stored under another platform are ignored by the extractors. It is forced to MS-DOS (`0`)
   * when {@link ZipWriterConstructorOptions#msdosAttributes} or
   * {@link ZipWriterConstructorOptions#msdosAttributesRaw} is set. Only the lower byte of the value survives in
   * both cases.
   *
   * @defaultValue 768, i.e. `3 << 8`, or 20 when {@link ZipWriterConstructorOptions#msDosCompatible} is set to `true`
   */
  versionMadeBy?: number;
  /**
   * `true` to mark the file names as UTF-8 setting the general purpose bit 11 in the header (see Appendix D -
   * Language Encoding (EFS)), `false` to mark the names as compliant with the original IBM Code Page 437.
   *
   * By default the flag is derived from the content: it is set when the encoded name or the encoded comment
   * of the entry holds a byte outside printable ASCII, and cleared otherwise. Printable ASCII is spelled
   * identically in UTF-8 and in Code Page 437, so the flag carries no information there, and every other
   * writer decides it the same way. A control character is not printable ASCII: Code Page 437 maps the bytes
   * 0x01 to 0x1f and the byte 0x7f to the IBM graphic characters rather than to the control characters
   * themselves, so a name or a comment holding one of them keeps the flag and stays readable. The comment is
   * part of the test because the flag announces its encoding too, so deriving from the name alone would
   * mislabel an ASCII name carrying a comment written in another language.
   *
   * Note that setting this option only sets the flag, it does not ensure that the file names are in the
   * correct encoding: when it is set to `false`, the names are still encoded in UTF-8 unless the
   * {@link ZipWriterConstructorOptions#encodeText} option is also set to encode them in the intended code page.
   * Setting it to `false` alone therefore produces an archive whose file names are mislabeled, holding UTF-8
   * bytes announced as Code Page 437: the names holding characters outside of ASCII are decoded incorrectly
   * by the readers trusting the flag, e.g. Python `zipfile` and Info-ZIP `unzip`. {@link ZipReader} decodes
   * them correctly because it detects valid UTF-8 names when the flag is clear, unless
   * {@link GetEntriesOptions#filenameEncoding} forces another encoding.
   *
   * @defaultValue `true` when the encoded name or comment holds a byte outside ASCII, `false` otherwise
   */
  useUnicodeFileNames?: boolean;
  /**
   * `true` to add a data descriptor.
   *
   * When set to `false`, the {@link ZipWriterConstructorOptions#bufferedWrite} option will automatically be
   * set to `true`. It will be automatically set to `false` when it is `undefined` and the
   * {@link ZipWriterConstructorOptions#bufferedWrite} option is set to `true`, or when the entry is a folder
   * or an empty entry stored without compression or encryption, since the header can then carry the sizes and
   * the CRC-32 directly. The same applies to an entry written with {@link ZipWriterConstructorOptions#passThrough}
   * from a reader of known size when {@link ZipWriterAddDataOptions#crc32} is provided, or when the entry is
   * AES-encrypted and therefore stores no CRC-32, unless it is encrypted with ZipCrypto, whose password
   * verification byte depends on this flag. It will be automatically set to `true` when the
   * {@link ZipWriterConstructorOptions#zipCrypto} option is set to `true`, except for such a folder or empty
   * entry, which holds no encrypted data and therefore needs no descriptor either. Otherwise, the default
   * value is `true`.
   */
  dataDescriptor?: boolean;
  /**
   * `true` to add the signature of the data descriptor.
   *
   * @defaultValue true
   */
  dataDescriptorSignature?: boolean;
  /**
   * `true` to write {@link EntryMetaData#externalFileAttributes} in MS-DOS format for folder entries.
   *
   * It also selects the MS-DOS platform for {@link ZipWriterConstructorOptions#versionMadeBy} and leaves the Unix
   * attributes out of the entries. Setting any Unix metadata option, e.g.
   * {@link ZipWriterConstructorOptions#unixMode} or {@link ZipWriterAddDataOptions#executable}, turns it back off, and setting
   * {@link ZipWriterConstructorOptions#msdosAttributesRaw} or {@link ZipWriterConstructorOptions#msdosAttributes}
   * turns it on, overriding an explicit `false`.
   *
   * MS-DOS era extractors, e.g. PKUNZIP 2.04g, only honor the directory attribute of entries declaring the
   * MS-DOS platform. Without this option, they extract folder entries as zero-length files, which can then
   * prevent extracting the files stored below the folders.
   *
   * Conversely, Info-ZIP `unzip` builds without Unicode support, e.g. the one shipped with macOS, translate the
   * filenames of entries declaring the MS-DOS platform from CP437 whatever the language encoding flag says.
   * They fail to extract entries with non-ASCII filenames written with this option, whereas the default Unix
   * platform leaves the filenames untouched.
   *
   * @defaultValue false
   */
  msDosCompatible?: boolean;
  /**
   * The external file attribute.
   *
   * When set explicitly, the value is written verbatim (including `0`), unless `unixMode`, `setuid`, `setgid`
   * or `sticky` is also set, in which case these options override the upper 16 bits while the lower 16 bits
   * are preserved. {@link ZipWriterConstructorOptions#msdosAttributesRaw} and
   * {@link ZipWriterConstructorOptions#msdosAttributes} replace the low byte of the value, except the directory
   * attribute (`0x10`), which is kept when it is set on a folder entry. When omitted, the value is derived from
   * the other options (e.g. the MS-DOS directory attribute for folder entries, Unix default permissions when
   * `msDosCompatible` is `false`).
   *
   * The attributes of a directory throw an {@link ERR_INVALID_DIRECTORY_ATTRIBUTES} error on an entry which has data
   * and is not a directory, whichever option sets them.
   */
  externalFileAttributes?: number;
  /**
   * The Unix owner id to write in the Unix extra field or as part of the external attributes.
   */
  uid?: number;
  /**
   * The Unix group id to write in the Unix extra field or as part of the external attributes.
   */
  gid?: number;
  /**
   * The Unix mode (st_mode bits) to use when writing external attributes.
   *
   * The value includes the Unix file type, so it is also how a symbolic link is written: pass
   * `0o120777` and use the path of the link target as the content of the entry. Extractors that
   * support symbolic links, e.g. Info-ZIP `unzip`, then restore the entry as a link.
   *
   * A folder entry is always written with `S_IFDIR` (`0o040000`), replacing any file type carried by the
   * value, so the same mode can be set once on the writer and reused for every entry. Any other entry keeps
   * the file type it is given, and is written with `S_IFREG` (`0o100000`) when the value carries none. Set
   * {@link ZipWriterConstructorOptions#externalFileAttributes} instead to write a mode with no
   * file type.
   */
  unixMode?: number;
  /**
   * `true` to set the setuid bit when writing the Unix mode.
   */
  setuid?: boolean;
  /**
   * `true` to set the setgid bit when writing the Unix mode.
   */
  setgid?: boolean;
  /**
   * `true` to set the sticky bit when writing the Unix mode.
   */
  sticky?: boolean;
  /**
   * Which Unix extra field format to write when creating entries that include Unix metadata.
   * - "infozip": Info-ZIP New Unix extra field (0x7875), storing variable-length uid/gid up to 32 bits.
   * - "unix": Info-ZIP Unix extra field type 2 (0x7855), storing fixed 2-byte uid/gid (0..65535); a
   *   larger uid or gid is rejected. The ids are written in the local file header only, the central
   *   directory copy is empty as Info-ZIP specifies, so a reader working from the central directory,
   *   {@link ZipReader} included, reports them once the entry data has been read. The Unix mode is not
   *   part of this field; it is written to the external file attributes.
   *
   * When {@link ZipFS} exports imported entries, their uid/gid are re-emitted as "infozip" regardless
   * of the field type found in the imported zip file, unless this option is set explicitly.
   */
  unixExtraFieldType?: "infozip" | "unix";
  /**
   * The internal file attribute.
   *
   * @defaultValue 0
   */
  internalFileAttributes?: number;
  /**
   * When provided, the low 8-bit MS-DOS attributes to write into external file attributes.
   * Must be an integer between 0 and 255.
   *
   * @remarks
   * Setting this option or {@link ZipWriterConstructorOptions#msdosAttributes} selects the MS-DOS platform for
   * the entry exactly as {@link ZipWriterConstructorOptions#msDosCompatible} does, and overrides that option
   * when it is explicitly set to `false`. {@link EntryMetaData#versionMadeBy} then loses its Unix upper byte
   * and no Unix mode is written, so the `0o100644` of a file entry and the `0o040755` of a folder entry are
   * lost. What counts is that the option is provided, not its value: `0` and `{}` trigger it too.
   *
   * Setting any Unix metadata option, i.e. {@link ZipWriterConstructorOptions#uid},
   * {@link ZipWriterConstructorOptions#gid}, {@link ZipWriterConstructorOptions#unixMode},
   * {@link ZipWriterConstructorOptions#unixExtraFieldType} or {@link ZipWriterAddDataOptions#executable},
   * takes precedence and keeps the Unix attributes, with the MS-DOS attributes written into the low byte.
   * The upper 24 bits of {@link ZipWriterConstructorOptions#externalFileAttributes} are preserved as well, although
   * the entry still declares the MS-DOS platform. Its low byte is replaced by the MS-DOS attributes, except the
   * directory attribute (`0x10`), which is kept when it is set on a folder entry.
   */
  msdosAttributesRaw?: number;
  /**
   * When provided, MS-DOS attribute flags (boolean object) to write into external file attributes low byte.
   *
   * @remarks
   * See {@link ZipWriterConstructorOptions#msdosAttributesRaw} for the platform this option selects and for
   * the Unix metadata it leaves out of the entry.
   */
  msdosAttributes?: {
    readOnly?: boolean;
    hidden?: boolean;
    system?: boolean;
    directory?: boolean;
    archive?: boolean;
  };
  /**
   * `false` to never write disk numbers in zip64 data.
   *
   * @defaultValue true
   */
  supportZip64SplitFile?: boolean;
  /**
   * `true`to produce zip files compatible with the USDZ specification: the data of the entries is aligned on 64-byte
   * boundaries and stored uncompressed unless the {@link ZipWriterConstructorOptions#level} or
   * {@link ZipWriterAddDataOptions#compressionMethod} options are set explicitly. Setting the
   * {@link ZipWriterConstructorOptions#password} option throws an {@link ERR_UNSUPPORTED_ENCRYPTION_USDZ} error.
   * Writing into a split zip file throws an {@link ERR_UNSUPPORTED_SPLIT_USDZ} error, since the 64-byte alignment
   * of an entry is invalidated when the disk it is written into rolls over.
   *
   * These constraints apply to the entries written with {@link ZipWriter#add} only. The entries copied with
   * {@link ZipWriter#appendZip} keep the layout of the source zip file and are not checked, so appending a
   * zip file that does not comply with the USDZ specification, or appending it when the size of the output
   * is not a multiple of 64 bytes, silently produces a non-compliant file.
   *
   * The option is only read when the {@link ZipWriter} is created; a value passed to
   * {@link ZipWriter#add} is ignored.
   *
   * @defaultValue false
   */
  usdz?: boolean;
  /**
   * `true` to write the data as-is without compressing it and without crypting it, `"compressed"` to encrypt it
   * without compressing it.
   *
   * @remarks
   * The data is never compressed, so the {@link ZipWriterConstructorOptions#level} option selects no codec, and
   * neither does the {@link ZipWriterAddDataOptions#compressionMethod} option: both describe how the data is
   * already compressed and are written as-is in the entry headers, the method in its own field and the level in
   * the level bits of the general purpose bit flag. The method must be set, otherwise an
   * {@link ERR_UNDEFINED_COMPRESSION_METHOD} error is thrown; the level is optional and leaves those bits unset.
   * The {@link ZipWriterAddDataOptions#crc32} option must be set as well, otherwise an {@link ERR_UNDEFINED_CRC32}
   * error is thrown, unless the entry is written as AES in AE-2 format, which stores no checksum.
   *
   * The level is read from the options of the entry only. A level set on the options of the writer applies to
   * the entries the writer compresses itself and is not inherited here, since it would describe data the writer
   * never produced. A stored entry carries no level bits either way, they describe compressed data.
   *
   * Some methods need these bits to decompress the data, e.g. Implode and LZMA. They are copied from the source
   * entry when the {@link ZipWriterAddDataOptions#entry} option is set, unless the level is set as well.
   *
   * The entries with no content, e.g. the directories, ignore this option entirely. Setting the {@link ZipWriterConstructorOptions#password} or the
   * {@link ZipWriterConstructorOptions#rawPassword} option throws an
   * {@link ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH} error, unless the
   * {@link ZipWriterConstructorOptions#encrypted} option is set to `true` to declare that the data is already
   * encrypted. In that case the password encrypts the other entries only, and the data written as-is keeps the
   * password it was encrypted with, which is not verified.
   *
   * The codecs run in a fixed order, the data is compressed and then encrypted, so this option selects how many
   * of these two stages are skipped rather than which one. `"compressed"` declares that the data is already
   * compressed but not yet encrypted, so the compression stage is skipped and the encryption stage runs: it
   * encrypts an entry without recompressing it, which is what the `true` value cannot express and why it rejects
   * a password. The {@link ZipWriterAddDataOptions#uncompressedSize} and
   * {@link ZipWriterAddDataOptions#compressionMethod} options are still the caller's to declare, since neither
   * can be derived from data which is not decompressed.
   *
   * The CRC32 of the entry cannot be computed either, so the {@link ZipWriterAddDataOptions#crc32} option is
   * the caller's to declare as well. It is written as-is for an entry which is not AES-encrypted, i.e. for a
   * plain or a ZipCrypto entry, both of which store the checksum in clear anyway. It is dropped for an
   * AES-encrypted entry, which is marked AE-2 with the checksum fields set to 0: the encryption stage runs
   * here, so this is a new encryption, and a stored plaintext checksum would let an attacker verify guessed
   * content without knowing the password. Only the `true` value may mark an entry AE-1, and only because the
   * data is then copied verbatim from an archive which already published that checksum.
   *
   * A value which is neither a boolean, `"compressed"` nor unset throws an {@link ERR_INVALID_PASS_THROUGH_VALUE}
   * error. The filesystem API copies entries verbatim and only accepts a boolean, see
   * {@link ERR_UNSUPPORTED_PASS_THROUGH_VALUE}.
   *
   * When the data was encrypted with ZipCrypto, the verification byte stored in the encrypted data depends on
   * the last modification date of the source entry if the data descriptor is used. The
   * {@link ZipWriterConstructorOptions#dataDescriptor} and {@link ZipWriterConstructorOptions#rawLastModDate}
   * values of the source entry must then be forwarded, otherwise reading the copied entry fails with an
   * {@link ERR_INVALID_PASSWORD} error. The filesystem API forwards them when exporting entries and throws an
   * {@link ERR_ZIP_CRYPTO_LAST_MOD_DATE} error if the date is overridden.
   */
  passThrough?: boolean | "compressed";
  /**
   * `true` to write encrypted data when `passThrough` is set to `true`.
   *
   * @remarks It declares that the data is already encrypted, so it does not apply when `passThrough` is set to
   * `"compressed"`, which encrypts the data itself.
   */
  encrypted?: boolean;
  /**
   * The offset of the first entry in the zip file.
   *
   * @remarks
   * When the option is undefined, the offset is the number of bytes already written into the
   * destination, read from its `size` property, see {@link WritableWriter#size}. A `size` property
   * set on a `WritableStream` instance passed directly to the {@link ZipWriter} constructor is
   * also read, for backward compatibility. When the option is set, the bytes between the size of
   * the destination and the offset are assumed to exist in the final zip file without being
   * written, e.g. when writing one part of a zip file assembled by the caller.
   *
   * The option is only read when the {@link ZipWriter} is created, e.g. by
   * {@link ZipDirectoryEntry#exportZip}; a value passed to {@link ZipWriter#add} is ignored.
   */
  offset?: number;
  /**
   * The compression method (e.g. 8 for DEFLATE, 0 for STORE).
   */
  compressionMethod?: number;
  /**
   * The function called for encoding the filename and the comment of the entry.
   *
   * zip.js encodes them in UTF-8 when the option is not set, so it must be set to write them in another
   * code page, together with {@link ZipWriterConstructorOptions#useUnicodeFileNames} set to `false` to
   * announce them as Code Page 437 instead of UTF-8.
   *
   * @param text The text to encode.
   * @param type The type of the encoded text, `"filename"` or `"comment"`.
   * @returns The encoded text or `undefined` if the text should be encoded by zip.js.
   */
  encodeText?(text: string, type: "filename" | "comment"): Uint8Array | undefined;
}

/**
 * Represents options passed to {@link FileEntry#getData}, {@link ZipWriter.add} and `{@link ZipDirectory}.export*`.
 *
 * @remarks
 * When passed to `{@link ZipDirectory}.export*`, these functions report the progress of the whole archive instead
 * of the progress of each entry: {@link EntryDataOnprogressOptions#onstart} and
 * {@link EntryDataOnprogressOptions#onend} are called once, and the total number of bytes is the sum of the sizes
 * of all the entries. Use {@link ZipDirectoryEntryExportOptions#onentryprogress} to be notified when each entry
 * is written.
 */
export interface EntryDataOnprogressOptions {
  /**
   * The function called when starting compression/decompression.
   *
   * @param total The total number of bytes.
   * @returns An empty promise or `undefined`.
   */
  onstart?(total: number): Promise<void> | void;
  /**
   * The function called during compression/decompression.
   *
   * @param progress The current progress in bytes.
   * @param total The total number of bytes.
   * @returns An empty promise or `undefined`.
   */
  onprogress?(progress: number, total: number): Promise<void> | void;
  /**
   * The function called when ending compression/decompression.
   *
   * @param computedSize The total number of bytes (computed).
   * @returns An empty promise or `undefined`.
   */
  onend?(computedSize: number): Promise<void> | void;
}

/**
 * Represents options passed to {@link ZipReader#getEntries}, {@link ZipReader#getEntriesGenerator}, and {@link ZipWriter#close}.
 */
export interface EntryOnprogressOptions {
  /**
   * The function called each time an entry is read/written.
   *
   * @param progress The entry index.
   * @param total The total number of entries.
   * @param entry The entry being read/written.
   * @returns An empty promise or `undefined`.
   */
  onprogress?(
    progress: number,
    total: number,
    entry: EntryMetaData
  ): Promise<void> | void;
}

/**
 * Represents an entry in a zip file (Filesystem API).
 */
export class ZipEntry {
  /**
   * The relative filename of the entry.
   */
  name: string;
  /**
   * The underlying {@link EntryMetaData} instance.
   */
  data?: EntryMetaData;
  /**
   * The ID of the instance.
   */
  id: number;
  /**
   * The parent directory of the entry.
   */
  parent?: ZipEntry;
  /**
   * The uncompressed size of the content.
   *
   * @remarks It is the size of the raw compressed content when the entry has been imported with the
   * `passThrough` option set to `true`, since the entry holds the compressed data in that case. The
   * uncompressed size of the original entry remains available in {@link ZipEntry#data}. Overriding
   * `passThrough` for a read or export leaves the size established at import unchanged.
   *
   * It is updated by the `{@link ZipFileEntry}#replace*()` methods, and it is `0` for an entry holding
   * a `ReadableStream` instance, whose size is only known once the entry has been read.
   */
  uncompressedSize: number;
  /**
   * The children of the entry.
   */
  children: ZipEntry[];
  /**
   * The options applied to the entry when the zip file is exported.
   *
   * @remarks
   * These are the options passed when the entry was added to the filesystem, updated by
   * {@link ZipEntry#setOptions}. An entry imported from a zip file has none until
   * {@link ZipEntry#setOptions} is called.
   */
  readonly options?: ZipWriterAddDataOptions;
  /**
   * Clones the entry
   *
   * @param deepClone `true` to clone all the descendants.
   */
  clone(deepClone?: boolean): ZipEntry;
  /**
   * Returns the full filename of the entry
   */
  getFullname(): string;
  /**
   * Returns the filename of the entry relative to a parent directory
   */
  getRelativeName(ancestor: ZipDirectoryEntry): string;
  /**
   * Tests if a {@link ZipDirectoryEntry} instance is an ancestor of the entry
   *
   * @param ancestor The {@link ZipDirectoryEntry} instance.
   */
  isDescendantOf(ancestor: ZipDirectoryEntry): boolean;
  /**
   * Tests if the entry or any of its children is password protected
   */
  isPasswordProtected(): boolean;
  /**
   * Tests the password on the entry and all children if any, returns `true` if the entry is not password protected
   */
  checkPassword(
    password: string,
    options?: EntryGetDataOptions
  ): Promise<boolean>;
  /**
   * Set the name of the entry
   *
   * @remarks A name holding `"/"` is split into path components, like the name passed to a
   * `{@link ZipDirectoryEntry}#add*()` method, so it moves the entry into the directories it names,
   * creating them when they do not exist. Renaming an entry to the name it already has does nothing.
   * Renaming it onto an existing sibling throws an {@link ERR_ENTRY_EXISTS} error, and renaming it
   * into itself or into one of its descendants throws. A name that the
   * `{@link ZipDirectoryEntry}#add*()` methods of the parent directory reject, e.g. one holding a
   * `".."` component, or one starting with `"C:"` when the parent is the root, throws an
   * {@link ERR_UNSAFE_FILENAME} error here too.
   *
   * @param name The new name of the entry.
   */
  rename(name: string): void;
  /**
   * Sets the options applied to the entry when the zip file is exported
   *
   * @remarks
   * The options are merged into {@link ZipEntry#options}, and an option set to `undefined` is removed
   * from it instead of being stored. They take precedence over the options passed to
   * `{@link ZipDirectoryEntry}#export*()` and over the metadata of the entry they were imported from,
   * exactly like the options passed when adding an entry to the filesystem.
   *
   * A directory created implicitly from a path gets its own ZIP record when you give it metadata
   * such as a nonempty comment, a timestamp, permissions or extra fields. Removing the last such
   * option with `undefined` makes the directory implicit again. Compression settings and options
   * passed to the export method alone do not create directory records.
   *
   * The options describing the data of an entry exported as-is, e.g.
   * {@link ZipWriterConstructorOptions#compressionMethod} and
   * {@link ZipWriterAddDataOptions#uncompressedSize}, are ignored: they are always the ones of the
   * original entry. The {@link ZipWriterAddDataOptions#directory} option and the progress callbacks
   * are ignored as well. Invalid option values are reported when the zip file is exported.
   *
   * @param options The options.
   */
  setOptions(options: ZipWriterAddDataOptions): void;
}

/**
 * Represents a file entry in the zip (Filesystem API).
 *
 * @remarks A `{@link ZipFileEntry}#replace*()` method describes the entry with the content it is
 * given: it updates {@link ZipEntry#uncompressedSize} and clears the pass-through state of an entry
 * imported with the {@link ZipReaderOptions#passThrough} option, since the bytes copied verbatim are
 * gone. Replacing the content of an entry therefore keeps {@link ZipFS#getExportedSize} exact.
 */
export class ZipFileEntry<ReaderType, WriterType> extends ZipEntry {
  /**
   * `void` for {@link ZipFileEntry} instances.
   */
  directory: void;
  /**
   * The {@link Reader} instance used to read the content of the entry. For imported entries,
   * `get*()` releases any temporary blob after each read. The reader retains its size and can
   * read the entry again from the source ZIP. ZIP exports leave this property unchanged.
   */
  reader:
    | Reader<ReaderType>
    | ReadableReader
    | ReadableStream
    | Reader<unknown>[]
    | ReadableReader[]
    | ReadableStream[];
  /**
   * The {@link Writer} instance used to write the content of the entry.
   *
   * @deprecated The property is never set, its value is always `undefined`.
   */
  writer:
    | Writer<WriterType>
    | WritableWriter
    | WritableStream
    | SplitDataWriterGenerator;
  /**
   * Retrieves the text content of the entry as a `string`
   *
   * @param encoding The encoding of the text.
   * @param options The options.
   * @returns A promise resolving to a `string`.
   */
  getText(encoding?: string, options?: ZipFileEntryGetDataOptions): Promise<string>;
  /**
   * Retrieves the content of the entry as a `Blob` instance
   *
   * @param mimeType The MIME type of the content.
   * @param options The options.
   * @returns A promise resolving to a `Blob` instance.
   */
  getBlob(mimeType?: string, options?: ZipFileEntryGetDataOptions): Promise<Blob>;
  /**
   * Retrieves the content of the entry as as a Data URI `string` encoded in Base64
   *
   * @param mimeType The MIME type of the content.
   * @param options The options.
   * @returns A promise resolving to a Data URI `string` encoded in Base64.
   */
  getData64URI(
    mimeType?: string,
    options?: ZipFileEntryGetDataOptions
  ): Promise<string>;
  /**
   * Retrieves the content of the entry as a `Uint8Array` instance
   *
   * @param options The options.
   * @returns A promise resolving to a `Uint8Array` instance.
   */
  getUint8Array(options?: ZipFileEntryGetDataOptions): Promise<Uint8Array>;
  /**
   * Retrieves the content of the entry via a `WritableStream` instance
   *
   * Unencrypted imported files and raw pass-through reads stream directly to the destination.
   * Discard partial output if a read fails, including a failure of the final CRC check.
   * Encrypted files are buffered during decryption so a failed attempt writes no data to the destination.
   *
   * @param writable The `WritableStream` instance.
   * @param options The options.
   * @returns A promise resolving to the `WritableStream` instance.
   */
  getWritable(
    writable?: WritableStream,
    options?: ZipFileEntryGetDataOptions
  ): Promise<WritableStream>;
  /**
   * Retrieves the content of the entry via a {@link Writer} instance
   *
   * @param writer The {@link Writer} instance.
   * @param options The options.
   * @returns A promise resolving to data associated to the {@link Writer} instance.
   */
  getData<Type>(
    writer:
      | Writer<unknown>
      | WritableWriter
      | WritableStream
      | SplitDataWriterGenerator,
    options?: ZipFileEntryGetDataOptions
  ): Promise<Type>;
  /**
   * Retrieves the content of the entry as an `ArrayBuffer` instance
   *
   * @param options The options.
   * @returns A promise resolving to an `ArrayBuffer` instance.
   */
  getArrayBuffer(options?: ZipFileEntryGetDataOptions): Promise<ArrayBuffer>;
  /**
   * Replaces the content of the entry with a `Blob` instance
   *
   * @param blob The `Blob` instance.
   */
  replaceBlob(blob: Blob): void;
  /**
   * Replaces the content of the entry with a `string`
   *
   * @param text The `string`.
   */
  replaceText(text: string): void;
  /**
   * Replaces the content of the entry with a Data URI `string` encoded in Base64
   *
   * @param dataURI The Data URI `string` encoded in Base64.
   */
  replaceData64URI(dataURI: string): void;
  /**
   * Replaces the content of the entry with a `Uint8Array` instance
   *
   * @param array The `Uint8Array` instance.
   */
  replaceUint8Array(array: Uint8Array): void;
  /**
   * Replaces the content of the entry with a `ReadableStream` instance
   *
   * @remarks The size of a `ReadableStream` instance is unknown, so the entry reports an undetermined
   * size, like an entry added with {@link ZipDirectoryEntry#addReadable}. {@link ZipFS#getExportedSize}
   * then throws an {@link ERR_UNDETERMINED_SIZE} error instead of returning a size it cannot predict.
   *
   * @param readable The `ReadableStream` instance.
   */
  replaceReadable(readable: ReadableStream): void;
}

/**
 * Represents a directory entry in the zip (Filesystem API).
 *
 * @remarks The `name` passed to an `{@link ZipDirectoryEntry}#add*()` method is split into path
 * components, exactly like the filename of an imported entry, so `addText("a/b.txt", text)` adds
 * `"b.txt"` to the `"a"` directory and creates that directory when it does not exist. Empty
 * components and `"."` components are ignored. The directories created that way are navigable like
 * any other entry. They are omitted from the ZIP unless given metadata with {@link ZipEntry#setOptions}.
 * A name holding a `".."` component, delimited by slashes or by backslashes, throws an
 * {@link ERR_UNSAFE_FILENAME} error before anything is added. So does a name made only of empty and
 * `"."` components (e.g. `""`, `"."` or `"./"`). So does a name added to the root whose first component
 * starts with a letter followed by a colon (e.g. `"C:"`) or with a backslash, since the exported filename
 * would then be absolute on Windows. Such a first component is accepted below the root, where it is not
 * at the start of the exported filename, except when exporting with
 * {@link ZipDirectoryEntryExportOptions#relativePath}. Imports are not affected: they follow
 * {@link GetEntriesOptions#filenameValidation}.
 */
export class ZipDirectoryEntry extends ZipEntry {
  /**
   * `true` for  {@link ZipDirectoryEntry} instances.
   */
  directory: true;
  /**
   * Gets a {@link ZipEntry} child instance from its relative filename
   *
   * @param name The relative filename.
   * @returns A {@link ZipFileEntry} or a {@link ZipDirectoryEntry} instance (use the {@link ZipFileEntry#directory} and {@link ZipDirectoryEntry#directory} properties to differentiate entries).
   */
  getChildByName(name: string): ZipEntry | undefined;
  /**
   * Gets the children of the directory
   *
   * @remarks The returned array is a snapshot taken when the method is called: entries added or removed
   * afterwards are not reflected, and an entry removed while the array is being iterated is still present
   * but detached from the filesystem.
   *
   * With `recursive`, the descendants are ordered level by level, i.e. the children of a directory come
   * before the children of its subdirectories, like the result of `readdir(path, { recursive: true })` in
   * Node.js. This is also the order in which `{@link ZipDirectoryEntry}#export*()` writes them.
   *
   * Unlike {@link ZipFS#entries}, the directory itself is not included and removed entries leave no empty slot.
   *
   * @param options The options.
   * @returns The array of {@link ZipEntry} instances.
   */
  getChildren(options?: ZipDirectoryEntryGetChildrenOptions): ZipEntry[];
  /**
   * Adds a directory
   *
   * @param name The relative filename of the directory.
   * @param options The options.
   * @returns A {@link ZipDirectoryEntry} instance.
   */
  addDirectory(
    name: string,
    options?: ZipWriterAddDataOptions
  ): ZipDirectoryEntry;
  /**
   * Adds an entry with content provided as text
   *
   * @param name The relative filename of the entry.
   * @param text The text.
   * @param options The options.
   * @returns A {@link ZipFileEntry} instance.
   */
  addText(
    name: string,
    text: string,
    options?: ZipWriterAddDataOptions
  ): ZipFileEntry<string, string>;
  /**
   * Adds a entry entry with content provided as a `Blob` instance
   *
   * @param name The relative filename of the entry.
   * @param blob The `Blob` instance.
   * @param options The options.
   * @returns A {@link ZipFileEntry} instance.
   */
  addBlob(
    name: string,
    blob: Blob,
    options?: ZipWriterAddDataOptions
  ): ZipFileEntry<Blob, Blob>;
  /**
   * Adds a entry entry with content provided as a Data URI `string` encoded in Base64
   *
   * @param name The relative filename of the entry.
   * @param dataURI The Data URI `string` encoded in Base64.
   * @param options The options.
   * @returns A {@link ZipFileEntry} instance.
   */
  addData64URI(
    name: string,
    dataURI: string,
    options?: ZipWriterAddDataOptions
  ): ZipFileEntry<string, string>;
  /**
   * Adds an entry with content provided as a `Uint8Array` instance
   *
   * @param name The relative filename of the entry.
   * @param array The `Uint8Array` instance.
   * @param options The options.
   * @returns A {@link ZipFileEntry} instance.
   */
  addUint8Array(
    name: string,
    array: Uint8Array,
    options?: ZipWriterAddDataOptions
  ): ZipFileEntry<Uint8Array, Uint8Array>;
  /**
   * Adds an entry with content fetched from a URL
   *
   * @param name The relative filename of the entry.
   * @param url The URL.
   * @param options The options.
   * @returns A {@link ZipFileEntry} instance.
   */
  addHttpContent(
    name: string,
    url: string,
    options?: HttpOptions & ZipWriterAddDataOptions
  ): ZipFileEntry<string, void>;
  /**
   * Adds a entry entry with content provided via a `ReadableStream` instance
   *
   * @param name The relative filename of the entry.
   * @param readable The `ReadableStream` instance.
   * @param options The options.
   * @returns A {@link ZipFileEntry} instance.
   */
  addReadable(
    name: string,
    readable: ReadableStream,
    options?: ZipWriterAddDataOptions
  ): ZipFileEntry<ReadableStream, void>;
  /**
   * Adds an entry with content provided via a `File` instance
   *
   * @param file The `File` instance.
   * @param options The options.
   * @returns A promise resolving to a {@link ZipFileEntry} or a {@link ZipDirectoryEntry} instance.
   */
  addFile(file: File, options?: ZipWriterAddDataOptions): Promise<ZipEntry>;
  /**
   * Adds an entry with content provided via a `FileSystemEntry` instance
   *
   * The options apply to every entry added, including the directories. The
   * {@link ZipWriterConstructorOptions#lastModDate} option replaces the last modification date of the
   * files, which is otherwise taken from each `FileSystemEntry` instance.
   *
   * The content of a directory whose name is empty, e.g. the `root` of a `FileSystem` instance, is added
   * directly to this directory.
   *
   * @param fileSystemEntry The `FileSystemEntry` instance.
   * @param options The options.
   * @returns A promise resolving to an array of {@link ZipFileEntry} or a {@link ZipDirectoryEntry} instances.
   */
  addFileSystemEntry(
    fileSystemEntry: FileSystemEntryLike,
    options?: ZipDirectoryEntryAddFileSystemHandleOptions
  ): Promise<ZipEntry[]>;
  /**
   * Adds an entry with content provided via a `FileSystemHandle` instance
   *
   * If a handle cannot be read, the original error is rethrown unmodified as an {@link EntryError},
   * whose {@link EntryError#entryName} is the path of the handle that failed, relative to the parent
   * of `fileSystemHandle`.
   *
   * The options apply to every entry added, including the directories. The
   * {@link ZipWriterConstructorOptions#lastModDate} option replaces the last modification date of the
   * files, which is otherwise taken from each `FileSystemHandle` instance.
   *
   * The content of a directory whose name is empty, e.g. the root of the Origin Private File System
   * returned by `navigator.storage.getDirectory()`, is added directly to this directory.
   *
   * @param fileSystemHandle The `fileSystemHandle` instance.
   * @param options The options.
   * @returns A promise resolving to an array of {@link ZipFileEntry} or a {@link ZipDirectoryEntry} instances.
   */
  addFileSystemHandle(
    fileSystemHandle: FileSystemHandleLike,
    options?: ZipDirectoryEntryAddFileSystemHandleOptions
  ): Promise<ZipEntry[]>;
  /**
   * Extracts a zip file provided as a `Blob` instance into the entry
   *
   * @param blob The `Blob` instance.
   * @param options  The options.
   * @returns A promise resolving to an array of the {@link ZipFileEntry} and {@link ZipDirectoryEntry}
   * instances created by the import, which includes the directories created for the path components of
   * the filenames.
   *
   * @remarks Use {@link ZipDirectoryEntry#importZip} with a {@link ZipReader} instance to read the data of the
   * zip file itself, e.g. its {@link ZipReader#prependedData} or its {@link ZipReader#comment} property.
   */
  importBlob(
    blob: Blob,
    options?: ZipDirectoryEntryImportOptions
  ): Promise<ZipEntry[]>;
  /**
   * Extracts a zip file provided as a Data URI `string` encoded in Base64 into the entry
   *
   * @param dataURI The Data URI `string` encoded in Base64.
   * @param options  The options.
   * @returns A promise resolving to an array of the {@link ZipFileEntry} and {@link ZipDirectoryEntry}
   * instances created by the import, which includes the directories created for the path components of
   * the filenames.
   *
   * @remarks Use {@link ZipDirectoryEntry#importZip} with a {@link ZipReader} instance to read the data of the
   * zip file itself, e.g. its {@link ZipReader#prependedData} or its {@link ZipReader#comment} property.
   */
  importData64URI(
    dataURI: string,
    options?: ZipDirectoryEntryImportOptions
  ): Promise<ZipEntry[]>;
  /**
   * Extracts a zip file provided as a `Uint8Array` instance into the entry
   *
   * @param array The `Uint8Array` instance.
   * @param options  The options.
   * @returns A promise resolving to an array of the {@link ZipFileEntry} and {@link ZipDirectoryEntry}
   * instances created by the import, which includes the directories created for the path components of
   * the filenames.
   *
   * @remarks Use {@link ZipDirectoryEntry#importZip} with a {@link ZipReader} instance to read the data of the
   * zip file itself, e.g. its {@link ZipReader#prependedData} or its {@link ZipReader#comment} property.
   */
  importUint8Array(
    array: Uint8Array,
    options?: ZipDirectoryEntryImportOptions
  ): Promise<ZipEntry[]>;
  /**
   * Extracts a zip file fetched from a URL into the entry
   *
   * @param url The URL.
   * @param options  The options.
   * @returns A promise resolving to an array of the {@link ZipFileEntry} and {@link ZipDirectoryEntry}
   * instances created by the import, which includes the directories created for the path components of
   * the filenames.
   *
   * @remarks Use {@link ZipDirectoryEntry#importZip} with a {@link ZipReader} instance to read the data of the
   * zip file itself, e.g. its {@link ZipReader#prependedData} or its {@link ZipReader#comment} property.
   */
  importHttpContent(
    url: string,
    options?: ZipDirectoryEntryImportHttpOptions
  ): Promise<ZipEntry[]>;
  /**
   * Extracts a zip file provided via a `ReadableStream` instance into the entry
   *
   * @param readable The `ReadableStream` instance.
   * @param options  The options.
   * @returns A promise resolving to an array of the {@link ZipFileEntry} and {@link ZipDirectoryEntry}
   * instances created by the import, which includes the directories created for the path components of
   * the filenames.
   *
   * @remarks Use {@link ZipDirectoryEntry#importZip} with a {@link ZipReader} instance to read the data of the
   * zip file itself, e.g. its {@link ZipReader#prependedData} or its {@link ZipReader#comment} property.
   *
   * The stream is buffered entirely in memory, because reading a zip file requires random access. To import
   * a large file without buffering it, use {@link ZipDirectoryEntry#importZip} with a seekable input, see
   * the {@link ZipReader} constructor remarks and the {@link Reader} examples.
   */
  importReadable(
    readable: ReadableStream,
    options?: ZipDirectoryEntryImportOptions
  ): Promise<ZipEntry[]>;
  /**
   * Extracts a zip file provided via a custom {@link Reader} instance or a {@link ZipReader} instance into
   * the entry
   *
   * @param reader The {@link Reader} instance or the {@link ZipReader} instance.
   * @param options  The options.
   * @returns A promise resolving to an array of the {@link ZipFileEntry} and {@link ZipDirectoryEntry}
   * instances created by the import, which includes the directories created for the path components of
   * the filenames.
   *
   * @remarks The filename of each entry is split into path components to build the tree of entries. Empty
   * components and `"."` components are ignored, so `"a//b.txt"`, `"./a/b.txt"` and `"a/./b.txt"` all produce
   * the same `"a/b.txt"` entry. Filenames are normalized and validated beforehand, see
   * {@link GetEntriesOptions#normalizeFilename} and {@link GetEntriesOptions#filenameValidation}.
   *
   * Export preserves the directory records in the source ZIP and writes directories created with
   * {@link ZipDirectoryEntry#addDirectory}. A directory inferred from a filename is navigable but
   * gets its own record only when given metadata with {@link ZipEntry#setOptions}.
   *
   * If the import fails, including when a filter throws, the import removes the entries it added
   * and restores any files, subdirectories and directory records it replaced. This also applies
   * when {@link ZipDirectoryEntryImportOptions#duplicates} is set to `"keep-last"`. Errors thrown
   * by a filter keep their original cause. {@link EntryError#entryName} identifies the failing entry.
   *
   * The import methods of {@link ZipFS} replace the whole content of the filesystem. When several of them are
   * in progress, the last one called wins: an older import still in progress throws an
   * {@link ERR_INVALID_FS_ENTRY} error instead of adding its entries. If all of them fail, the content from
   * before the first one is restored.
   *
   * Passing a {@link ZipReader} instance is the way to read the data of the zip file itself, e.g. its
   * {@link ZipReader#prependedData} or its {@link ZipReader#comment} property, since the instance created
   * otherwise is not exposed. Its options are used as defaults for the options passed here, and it must not
   * have read its entries yet when it is created over a `ReadableStream` instance, which can only be read once.
   *
   * Like the {@link ZipReader} constructor, a `ReadableStream` input is buffered entirely in memory, see
   * its remarks and the {@link Reader} examples for reading large seekable resources with random access.
   */
  importZip(
    reader:
      | Reader<unknown>
      | ReadableReader
      | ReadableStream
      | Reader<unknown>[]
      | ReadableReader[]
      | ReadableStream[]
      | ZipReader<unknown>,
    options?: ZipDirectoryEntryImportOptions
  ): Promise<ZipEntry[]>;
  /**
   * Returns a `Blob` instance containing a zip file of the entry and its descendants
   *
   * @param options  The options.
   * @returns A promise resolving to the `Blob` instance.
   */
  exportBlob(options?: ZipDirectoryEntryExportOptions): Promise<Blob>;
  /**
   * Returns a Data URI `string` encoded in Base64 containing a zip file of the entry and its descendants
   *
   * @param options  The options.
   * @returns A promise resolving to the Data URI `string` encoded in Base64.
   */
  exportData64URI(options?: ZipDirectoryEntryExportOptions): Promise<string>;
  /**
   * Returns a `Uint8Array` instance containing a zip file of the entry and its descendants
   *
   * @param options  The options.
   * @returns A promise resolving to the `Uint8Array` instance.
   */
  exportUint8Array(
    options?: ZipDirectoryEntryExportOptions
  ): Promise<Uint8Array>;
  /**
   * Creates a zip file via a `WritableStream` instance containing the entry and its descendants
   *
   * @param writable The `WritableStream` instance.
   * @param options  The options.
   * @returns A promise resolving to the `WritableStream` instance.
   */
  exportWritable(
    writable?: WritableStream,
    options?: ZipDirectoryEntryExportOptions
  ): Promise<WritableStream>;
  /**
   * Writes the entry and its descendants into a directory as files and sub-directories via the File System Access API (e.g. the Origin Private File System). Files are streamed and directories are merged into the target; colliding files are overwritten. This is the inverse of {@link ZipDirectoryEntry#addFileSystemHandle}.
   *
   * If an entry cannot be written, the original error is rethrown unmodified as an {@link EntryError},
   * whose {@link EntryError#entryName} is the name of the entry that failed, relative to this entry.
   *
   * The export is not atomic and nothing is rolled back, because the target is merged into rather
   * than replaced: a file that already existed cannot be restored once overwritten. On failure the
   * target is left as follows, and {@link EntryError#exportedEntryNames} lists the files that
   * completed:
   * - files written before the failure are left in place, complete and valid;
   * - a file whose write started but did not finish is left empty, because it is created before its
   *   content is streamed; this includes the entry that failed and, with `concurrent`, every entry
   *   cancelled alongside it;
   * - files that already existed in the target keep their previous content unless they were
   *   overwritten in full;
   * - entries not started yet are missing, as are the directories that would have held them.
   *
   * Running the same export again is the supported way to recover, since directories are merged and
   * files are overwritten.
   *
   * @remarks An entry flagged as a symbolic link by {@link EntryMetaData#symlink} is written
   * as a regular file whose content is the path of the link target, because the File System Access API cannot
   * create symbolic links.
   *
   * @param directoryHandle The target `FileSystemDirectoryHandle` instance.
   * @param options The options.
   * @returns A promise resolving to the target `FileSystemDirectoryHandle` instance.
   */
  exportFileSystemHandle(
    directoryHandle: FileSystemDirectoryHandle,
    options?: ZipDirectoryEntryExportFileSystemHandleOptions
  ): Promise<FileSystemDirectoryHandle>;
  /**
   * Creates a zip file via a custom {@link Writer} instance containing the entry and its descendants
   *
   * @remarks A {@link ZipWriter} instance can be passed instead of a {@link Writer}, the symmetric
   * counterpart of passing a {@link ZipReader} to {@link ZipDirectoryEntry#importZip}. The entries are
   * added to that writer and the archive is left open, so the caller closes it with
   * {@link ZipWriter#close} and can add entries of its own before or after, export several trees into
   * one archive, and read {@link ZipWriter#warnings}, which is otherwise unreachable through the
   * filesystem API. The options of that writer keep governing the entries, exactly as they do for a
   * direct call to {@link ZipWriter#add}, and the options passed here take precedence over them. The
   * options that only apply when the writer is created are ignored. `bufferedWrite` is not one of
   * them, it is honored here as it is on {@link ZipWriter#add}; what differs is its default, which
   * the export sets to `true` only for a writer it creates itself. A supplied writer therefore
   * buffers only when the option is passed here or to its own constructor.
   *
   * The archive is closed by the caller, so everything that happens at close time is the caller's to pass to
   * {@link ZipWriter#close}, and passing it here instead does nothing. That covers
   * {@link ZipDirectoryEntryExportOptions#globalComment}, which is the first argument of that method, and
   * {@link ZipWriterCloseOptions#signCentralDirectory}, which is one of its options. Both describe the whole
   * archive rather than the exported tree, so an archive composed of several trees carries one of each,
   * written by the single {@link ZipWriter#close} call that finalizes it.
   *
   * @param writer The {@link Writer} instance, or the {@link ZipWriter} instance to add the entries to.
   * @param options  The options.
   * @returns A promise resolving to the data, or to the {@link ZipWriter} instance it was passed.
   */
  exportZip(
    writer:
      | Writer<unknown>
      | WritableWriter
      | WritableStream
      | SplitDataWriterGenerator
      | ZipWriter<unknown>,
    options?: ZipDirectoryEntryExportOptions
  ): Promise<unknown>;
  /**
   * Computes the exact size in bytes of the zip file that `export*()` would produce for the entry
   * and its descendants, without reading or compressing file contents. For files imported from
   * a ZIP, the calculation reads the local header of each file on every call, to account for
   * timestamps and Unix ownership fields missing from the central directory. With a remote archive,
   * this costs one or two range requests per file. These reads can fail like the export would,
   * e.g. with {@link ERR_LOCAL_FILE_HEADER_NOT_FOUND} on a damaged archive, or with a local header
   * validation error when {@link ZipReaderOptions#checkLocalDirectory} is set.
   *
   * Pass the same options object that will be passed to the export method, otherwise the result
   * will not match. The computation assumes the export creates the writer, where `bufferedWrite`
   * defaults to `true`; a {@link ZipWriter} passed to {@link ZipDirectoryEntry#exportZip} defaults
   * it to `false` instead, which adds a data descriptor to every entry, so pass the value that
   * writer uses here too. The size is only determinable when every descendant is stored (i.e. `level` is
   * set to 0) or passed through, and has a known size; {@link ERR_UNDETERMINED_SIZE} is thrown
   * otherwise. Encryption does not prevent it, the overhead of ZipCrypto and AES being fixed.
   *
   * The intended use is setting the `Content-Length` header of a zip file streamed over HTTP.
   *
   * @remarks Entries added with {@link ZipDirectoryEntry#addReadable} never have a known size, and
   * entries added with {@link ZipDirectoryEntry#addHttpContent} only get one once their content has
   * been read. The returned size assumes a single output file, it does not apply to split zip files.
   *
   * {@link ERR_UNDETERMINED_SIZE} is also thrown when the size depends on the order in which the
   * entries are physically written, which the buffered write path only determines at write time.
   * This happens when `usdz` is set, since the alignment padding depends on the offset of each
   * entry, and when the archive exceeds 4GB and the order could change the result, since the
   * offsets recorded in the central directory are then extended to 64 bits. Entries of equal size
   * put the same entries past 4GB whatever the order, so they stay determinable unless they differ
   * in whether they already carry a zip64 field, which changes the cost of crossing that boundary.
   * Passing `bufferedWrite: false` makes both determinable again, as does exporting a tree where no
   * directory written to the ZIP has children. Implicit directories without metadata are exempt,
   * so `addText("a/b.txt", text)` stays determinable, while `addDirectory("a")` followed by two
   * `addText` calls on it does not. It is thrown as well when
   * `signCentralDirectory` is set, the length of the signature being unknown until it is computed.
   *
   * An entry asking for compression is stored instead when no deflate implementation is reachable,
   * which is what the export writes as well. Its size is determinable then, so the same call throws
   * on a platform carrying deflate and returns a size on one that does not.
   *
   * @param options The options.
   * @returns A promise resolving to the size in bytes.
   * @throws {@link ERR_UNDETERMINED_SIZE} if the size cannot be determined.
   */
  getExportedSize(options?: ZipDirectoryEntryExportOptions): Promise<number>;
}

/**
 * Represents the options supplying several passwords to the entries imported from a zip file, tried in
 * order when an entry is read.
 *
 * @remarks
 * The core API takes one password per reader or per call. The filesystem API adds a list of
 * candidates and a function asked for a password when the candidates fail, because it reads each
 * entry into memory before using it and can therefore try again. The candidates are tried in this
 * order: the {@link ZipReaderOptions#password} or {@link ZipReaderOptions#rawPassword} option,
 * then the passwords that already decrypted an entry of the same imported zip file, most recent first,
 * then the {@link PasswordCandidatesOptions#passwords} option. Each candidate is tried once per entry,
 * and the entries of a zip file overwhelmingly share one password, so an archive costs one extra
 * attempt per wrong candidate ahead of the right one, and not one per entry.
 *
 * A candidate is rejected when the entry raises an {@link ERR_INVALID_PASSWORD} error, which both
 * encryption methods do on the first bytes of the entry, before any content is produced. An entry
 * encrypted with ZipCrypto verifies the password on a single byte, so one wrong password in 256 passes
 * that check and fails while reading the content instead: for such entries the password is first
 * verified alone, the CRC32 of the content is then checked whatever the {@link ZipReaderOptions#checkCrc32}
 * option says, and a read failing with an {@link ERR_INVALID_CRC32}, {@link ERR_INVALID_COMPRESSED_DATA}
 * or {@link ERR_INVALID_UNCOMPRESSED_SIZE} error is treated as a wrong password and the next candidate is
 * tried. Any other failure, e.g. a failure of the reader or an {@link ERR_CODEC_OUT_OF_MEMORY} error, is
 * reported as-is. A corrupted entry read with the right password is reported as a wrong password too,
 * since nothing tells it from a wrong password passing the check. An entry encrypted with AES verifies
 * the password on two bytes, so one wrong password in 65,536 passes that check. When the read that follows
 * fails, e.g. with an {@link ERR_INVALID_AUTHENTICATION_CODE} error, the next candidates are tried as well,
 * but the failure is reported as-is if none of them decrypts the entry, without calling the
 * {@link PasswordCandidatesOptions#requestPassword} function, since the entry is most likely corrupted.
 *
 * The options are set when importing the zip file, in the {@link ZipDirectoryEntryExportOptions#readerOptions}
 * option of an export, and when reading one entry with `{@link ZipFileEntry}#get*()`. They apply to the
 * entries imported from a zip file only, and never to the entries read as-is with the
 * {@link ZipReaderOptions#passThrough} option, which are not decrypted. They are ignored as well for an
 * entry using PKWARE Strong Encryption, which zip.js cannot decrypt: reading it raises an
 * {@link ERR_UNSUPPORTED_ENCRYPTION} error without trying any password.
 */
export interface PasswordCandidatesOptions {
  /**
   * The passwords tried in order, after the {@link ZipReaderOptions#password} option and the
   * passwords already accepted by another entry of the same imported zip file. An empty string is
   * ignored.
   *
   * When every candidate fails, the entry raises an {@link ERR_INVALID_PASSWORD} error whose `cause` is
   * the error raised by the last candidate, unless the {@link PasswordCandidatesOptions#requestPassword}
   * option is set.
   *
   * A value which is neither an array of strings nor unset throws an {@link ERR_INVALID_PASSWORDS}
   * error.
   */
  passwords?: string[];
  /**
   * The function asked for a password when every candidate has failed, or when there is none. It is
   * called with the entry being read and with the error raised by the last candidate, which is
   * `undefined` when no candidate was tried, and it can return a promise, e.g. when it prompts the user.
   *
   * A string is tried on the entry, and the function is called again when it fails, with the
   * {@link ERR_INVALID_PASSWORD} error. `undefined` or `null` gives up: the entry raises an
   * {@link ERR_INVALID_PASSWORD} error whose `cause` is the error raised by the last candidate, or an
   * {@link ERR_ENCRYPTED} error when no candidate was tried. A value of another type throws an
   * {@link ERR_INVALID_REQUEST_PASSWORD} error. The
   * function is not called for the entries whose password is already known, nor for an entry using
   * PKWARE Strong Encryption.
   *
   * When several entries are read concurrently, e.g. by `{@link ZipDirectoryEntry}#export*()` with the
   * {@link ZipWriterConstructorOptions#bufferedWrite} option, only one call is pending at a time: the
   * other entries wait for its answer and try it before asking themselves. Cancelling the whole
   * operation from the function is done with the {@link ZipReaderOptions#signal} option, since giving
   * up fails the entry being read only.
   *
   * A value which is neither a function nor unset throws an {@link ERR_INVALID_REQUEST_PASSWORD}
   * error.
   *
   * @param entry The entry being read.
   * @param error The error raised by the last candidate, `undefined` when no candidate was tried.
   * @returns The password to try, or `undefined` to give up.
   */
  requestPassword?(
    entry: FileEntry,
    error?: Error
  ): Promise<string | undefined | null> | string | undefined | null;
}

/**
 * Represents the options passed to `{@link ZipDirectoryEntry}#import*()`.
 */
export interface ZipDirectoryEntryImportOptions
  extends Omit<ZipReaderConstructorOptions, "passThrough">,
    EntryOnprogressOptions,
    PasswordCandidatesOptions {
  /**
   * Cancels listing and importing entries. Cancellation restores the previous tree and rejects
   * with the abort reason unchanged. This signal does not apply to subsequent reads of the
   * imported entries. A signal passed to the constructor of a {@link ZipReader} given to
   * {@link ZipDirectoryEntry#importZip} is different: it cancels the import when this option is not
   * set, and it keeps applying to the reads of the entries, as for any {@link ZipReader}.
   *
   * The import does not yield to the event loop between entries. An application that must repaint
   * its progress or handle a user's cancellation during a very large import can pass an asynchronous
   * {@link ZipDirectoryEntryImportOptions#filter} that awaits a timer from time to time.
   */
  signal?: AbortSignal;
  /**
   * `true` to import the entries of the zip file as-is, without decompressing and decrypting them
   *
   * @remarks Only a boolean, where {@link ZipReaderOptions#passThrough} also takes `"compressed"`: the
   * filesystem copies each entry through a writer, which has nowhere to put content that is still
   * compressed. `"compressed"` throws an {@link ERR_UNSUPPORTED_PASS_THROUGH_VALUE} error.
   */
  passThrough?: boolean;
  /**
   * The policy applied when two entries of the imported zip file claim the same node of the tree
   *
   * @remarks
   * The tree indexes the entries by path, whereas a zip file stores a flat list of filenames, so two
   * entries can claim one node: they can hold the same filename, hold filenames differing only by the
   * path components ignored when building the tree (e.g. `"a/b.txt"` and `"./a/b.txt"`), or one can be
   * a file and the other a directory holding it (e.g. `"a"` and `"a/b.txt"`).
   *
   * `"throw"` refuses the zip file with an {@link ERR_DUPLICATE_IMPORTED_ENTRY} error, whose
   * `cause.entry` property holds the {@link EntryMetaData} instance of the entry that could not be
   * imported. The filesystem is left unchanged, i.e. the entries imported before the error are
   * removed and the content held before the import is restored.
   *
   * `"keep-first"` ignores the entry claiming a node already taken, and `"keep-last"` replaces the
   * entry holding the node, which is the behavior of most zip tools. The entries that do not collide
   * are imported in both cases.
   *
   * When both entries are directory records, `"keep-last"` replaces the record held by the node and keeps
   * the entries already imported below it, which belong to the node rather than to either record. A
   * directory record claiming a node created implicitly by the entries below it is not a collision, it is
   * the record that node was missing.
   *
   * A file claiming a node already holding a directory is the one collision that also drops entries that
   * did not collide: `"keep-last"` replaces the directory with the file, and the entries below it go with
   * it, since a file node cannot hold them. `"keep-first"` keeps the directory and its entries and ignores
   * the file instead, so the two policies are mirrors of each other for that shape.
   *
   * The policy applies to the entries kept by {@link ZipDirectoryEntryImportOptions#filter} only: an entry
   * left out claims no node, so it collides with nothing, and `"keep-first"` keeps the first entry that the
   * filter let through.
   *
   * @defaultValue "throw"
   */
  duplicates?: "throw" | "keep-first" | "keep-last";
  /**
   * The function called for each entry of the zip file to decide whether it is imported.
   *
   * It receives the entry read from the central directory and the entry is imported when it returns (or
   * resolves to) `true`. The function can read the data of the entry with {@link FileEntry#getData} to decide,
   * with the {@link ZipReaderOptions#password} option of the import when the entry is encrypted.
   *
   * @remarks
   * The entries left out never reach the {@link ZipDirectoryEntryImportOptions#duplicates} policy, so an
   * entry can be replaced by leaving it out and adding its replacement afterwards.
   *
   * A zip file stores a flat list of filenames, where a directory record is optional and may come after the
   * entries below it, so leaving out a directory entry does not leave out the files below it: filter them on
   * their filename instead. The parent directories of an imported file are still created when the zip file
   * holds no record for them, as without the option.
   *
   * A value which is neither a function nor unset throws an {@link ERR_INVALID_FUNCTION_OPTION} error.
   *
   * @param entry The entry read from the zip file.
   * @returns `true` to import the entry.
   */
  filter?: (entry: Entry) => boolean | Promise<boolean>;
}

/**
 * Represents the options passed to {@link ZipDirectoryEntry#addFileSystemHandle} and
 * {@link ZipDirectoryEntry#addFileSystemEntry}.
 */
export interface ZipDirectoryEntryAddFileSystemHandleOptions extends ZipWriterAddDataOptions {
  /**
   * Cancels traversal and removes the entries added by this call, which rejects with the abort
   * reason unchanged. The signal is not stored on the entries for later exports.
   */
  signal?: AbortSignal;
  /**
   * The function called for each file and directory found to decide whether it is added.
   *
   * It receives the handle and its path, i.e. the name of the handle passed to the method followed by the
   * names of the directories walked down to it, and the file or directory is added when it returns (or
   * resolves to) `true`. The handle passed to the method is visited first, with its name as the path. When
   * that name is empty, the paths start with the names of the files and directories it holds.
   *
   * @remarks
   * Leaving out a directory leaves out its whole content, which is not visited. The entries added carry the
   * other options, and never this one.
   *
   * {@link ZipDirectoryEntry#addFileSystemEntry} passes a handle built from each `FileSystemEntry`
   * instance, which exposes `kind` and `name` and the `getFile()` or `values()` method of its kind.
   *
   * A value which is neither a function nor unset throws an {@link ERR_INVALID_FUNCTION_OPTION} error.
   *
   * @param handle The handle of the file or directory.
   * @param path The path of the handle, relative to the parent of the handle passed to the method.
   * @returns `true` to add the file or directory.
   */
  filter?: (handle: FileSystemHandle, path: string) => boolean | Promise<boolean>;
}

/**
 * Represents the options passed to {@link ZipDirectoryEntry#importHttpContent}.
 */
export interface ZipDirectoryEntryImportHttpOptions
  extends ZipDirectoryEntryImportOptions,
    HttpOptions {}

/**
 * Represents the options passed to {@link ZipDirectoryEntry#getChildren} and {@link ZipFS#getChildren}.
 */
export interface ZipDirectoryEntryGetChildrenOptions {
  /**
   * `true` to return all the descendants of the directory instead of its direct children only.
   *
   * @defaultValue false
   */
  recursive?: boolean;
}

/**
 * Represents the options passed to `{@link ZipDirectoryEntry}#export*()`.
 *
 * @remarks
 * The options set here apply to every entry of the exported zip file, including the entries imported
 * from a zip file: such an entry keeps the metadata of the entry it was imported from, e.g. its
 * {@link ZipWriterConstructorOptions#lastModDate} option, only when the option is not set here. The
 * options passed when adding an entry to the filesystem take precedence over the options set here, and
 * the options describing the data of the entries exported as-is, e.g.
 * {@link ZipWriterConstructorOptions#compressionMethod} and
 * {@link ZipWriterAddDataOptions#uncompressedSize}, are always the ones of the original entries.
 *
 * The writer reads imported ZIP entries as it processes them. Each active entry is read into a
 * temporary blob that the export releases once the writer finishes with that entry. With
 * `bufferedWrite: false` entries are processed one at a time. Parallel writes are limited by
 * {@link Configuration#maxWorkers}. A read error can therefore occur after earlier entries have
 * reached the output. A caller-supplied {@link ZipWriter} retains completed entries on failure.
 *
 * The {@link ZipWriterConstructorOptions#password} option encrypts the exported zip file. It never
 * decrypts the entries being exported: the password of an entry imported from an encrypted zip file
 * must be passed in the {@link ZipDirectoryEntryExportOptions#readerOptions} option instead.
 *
 * Likewise, the {@link ZipWriterConstructorOptions#passThrough} option describes the data returned
 * by the Reader instances. Exporting entries imported from a zip file as-is is done with the
 * {@link ZipReaderOptions#passThrough} option in the
 * {@link ZipDirectoryEntryExportOptions#readerOptions} option instead. Setting it here throws an
 * {@link ERR_INVALID_PASS_THROUGH} error, unless the {@link ZipWriterAddDataOptions#uncompressedSize}
 * option of every entry holding content is known.
 *
 * Exporting entries as-is and setting the {@link ZipWriterConstructorOptions#password} option encrypts
 * the compressed data of the entries that were not encrypted, without recompressing it. Entries
 * imported from an encrypted zip file are exported as-is and keep the password they were encrypted with.
 *
 * The {@link ZipWriterConstructorOptions#preventClose} option only applies when the caller owns the
 * writable, i.e. when a {@link WritableWriter} instance is passed to
 * {@link ZipDirectoryEntry#exportZip} or {@link ZipDirectoryEntry#exportWritable}. It is ignored by the
 * other `{@link ZipDirectoryEntry}#export*()` methods, whose Writer instance can only return its data
 * once its writable is closed.
 *
 * An entry added without a {@link ZipWriterAddDataOptions#lastModDate} option is dated with the moment
 * it was added, so exporting an unchanged tree twice produces the same bytes. That date is the weakest
 * one: it is replaced by the date of the entry the tree was imported from, which is itself replaced by
 * the {@link ZipWriterConstructorOptions#lastModDate} option passed here, which pins every date of the
 * exported zip file. Only a {@link ZipWriterAddDataOptions#lastModDate} option passed when the entry
 * was added takes precedence over all of them.
 */
export interface ZipDirectoryEntryExportOptions
  extends ZipWriterConstructorOptions,
    EntryDataOnprogressOptions {
  /**
   * `true` to use filenames relative to the entry instead of full filenames.
   */
  relativePath?: boolean;
  /**
   * The MIME type of the exported data when relevant.
   */
  mimeType?: string;
  /**
   * The function called for each entry of the tree to decide whether it is exported.
   *
   * It receives the {@link ZipEntry} instance and the entry is exported when it returns (or resolves to)
   * `true`. The entries are visited in tree order, parents first, and every call completes before any data
   * is written.
   *
   * @remarks
   * Leaving out a directory leaves out its whole subtree, which is not visited. The entries left out are not
   * read, so a `ReadableStream` added with {@link ZipDirectoryEntry#addReadable} stays unconsumed, and they are
   * not counted by {@link ZipDirectoryEntry#getExportedSize}, by the `total` of
   * {@link ZipDirectoryEntryExportOptions#onentryprogress} or by the `total` of
   * {@link EntryDataOnprogressOptions#onprogress}. The tree itself is left unchanged.
   *
   * A value which is neither a function nor unset throws an {@link ERR_INVALID_FUNCTION_OPTION} error.
   *
   * @param entry The entry of the tree.
   * @returns `true` to export the entry.
   */
  filter?: (entry: ZipEntry) => boolean | Promise<boolean>;
  /**
   * The function called each time an entry is written.
   *
   * @remarks
   * This function reports the entries whereas {@link EntryDataOnprogressOptions#onprogress} reports the
   * bytes. It is called once per entry, after the entry has been written, so `progress` reaches `total`
   * when the last entry is written.
   *
   * When {@link ZipWriterConstructorOptions#bufferedWrite} is enabled, the entries are written
   * concurrently: `progress` counts the entries written instead of giving the position of the entry in
   * the zip file.
   *
   * @param progress The number of entries written.
   * @param total The total number of entries.
   * @param entry The entry written.
   * @returns An empty promise or `undefined`.
   */
  onentryprogress?(
    progress: number,
    total: number,
    entry: EntryMetaData
  ): Promise<void> | void;
  /**
   * The comment of the exported entries, see {@link ZipWriterAddDataOptions#comment}.
   *
   * @remarks
   * It replaces the comment of the entries imported from a zip file. An entry added with a `comment` option of
   * its own keeps that comment. The comment of the zip file itself is
   * {@link ZipDirectoryEntryExportOptions#globalComment}.
   */
  comment?: string;
  /**
   * The global comment of the zip file, see {@link ZipWriter#close}.
   *
   * @remarks
   * The comment of each entry is {@link ZipDirectoryEntryExportOptions#comment}.
   *
   * Ignored by {@link ZipDirectoryEntry#exportZip} when it is given a {@link ZipWriter}, since the archive is
   * then closed by the caller: pass it to {@link ZipWriter#close} instead.
   */
  globalComment?: Uint8Array;
  /**
   * The function called for signing the central directory, see
   * {@link ZipWriterCloseOptions#signCentralDirectory}.
   *
   * @remarks
   * Ignored by {@link ZipDirectoryEntry#exportZip} when it is given a {@link ZipWriter}, since the archive is
   * then closed by the caller: pass it to {@link ZipWriter#close} instead, which also keeps a single signature
   * over an archive composed of several exported trees.
   *
   * @param directory The raw data of the central directory records.
   * @returns The data of the digital signature record.
   */
  signCentralDirectory?(
    directory: Uint8Array
  ): Uint8Array | PromiseLike<Uint8Array>;
  /**
   * The options passed to the Reader instances.
   *
   * @remarks
   * The {@link ZipReaderOptions#password} option must be set here to export entries imported from an
   * encrypted zip file, since the {@link ZipDirectoryEntryExportOptions#password} option sets the
   * password used to encrypt the exported zip file instead.
   *
   * The {@link ZipReaderOptions#passThrough} option set here exports the entries imported from a zip
   * file as-is, without decompressing and decrypting them, exactly as importing them with this option
   * does. Setting it to `false` overrides an import with `passThrough: true` for this export.
   * When the export sets a password, the entries that were not encrypted are encrypted without being
   * recompressed. It is ignored by the entries added to the filesystem, which are compressed as usual.
   *
   * A value which is neither an object nor unset throws an {@link ERR_INVALID_READER_OPTIONS} error.
   */
  readerOptions?: Omit<ZipReaderConstructorOptions, "passThrough"> & { passThrough?: boolean } & PasswordCandidatesOptions;
}

/**
 * Represents the options passed to {@link ZipDirectoryEntry#exportFileSystemHandle} and {@link ZipFS#exportFileSystemHandle}.
 *
 * @remarks
 * The {@link ZipReaderOptions#preventClose} option is ignored: the export owns the writable of each
 * file it creates and must close it for the data to be written.
 */
export interface ZipDirectoryEntryExportFileSystemHandleOptions
  extends EntryGetDataOptions,
    PasswordCandidatesOptions {
  /**
   * `true` to write independent files concurrently instead of one after another.
   * Up to {@link Configuration#maxWorkers} files can be open for writing at once across
   * all directories in this export. The limit applies even when web workers are disabled.
   *
   * When an entry fails, the entries still in flight are cancelled and the ones not started yet are
   * skipped, so a failed export stops as early as it does when writing one file after another. An
   * entry whose write has already been requested may still be created, because the File System
   * Access API cannot cancel a pending `getFileHandle` or `getDirectoryHandle` call.
   *
   * @defaultValue false
   */
  concurrent?: boolean;
  /**
   * The function called for each entry of the tree to decide whether it is written.
   *
   * It receives the {@link ZipEntry} instance and the entry is written when it returns (or resolves to)
   * `true`. The entries are visited in tree order, parents first, and every call completes before any file
   * or directory is created.
   *
   * @remarks
   * Leaving out a directory leaves out its whole subtree, which is not visited and not created. The entries
   * left out are not read and not counted by the `total` of {@link EntryDataOnprogressOptions#onprogress}.
   * The tree itself is left unchanged.
   *
   * A value which is neither a function nor unset throws an {@link ERR_INVALID_FUNCTION_OPTION} error.
   *
   * @param entry The entry of the tree.
   * @returns `true` to write the entry.
   */
  filter?: (entry: ZipEntry) => boolean | Promise<boolean>;
  /**
   * The options passed to the Reader instances.
   *
   * @remarks
   * These options override the ones passed at the top level. The {@link ZipReaderOptions#password}
   * option can be set here or at the top level, unlike {@link ZipDirectoryEntryExportOptions} where
   * the top-level password encrypts the exported zip file instead.
   *
   * A value which is neither an object nor unset throws an {@link ERR_INVALID_READER_OPTIONS} error.
   */
  readerOptions?: Omit<ZipReaderConstructorOptions, "passThrough"> & { passThrough?: boolean } & PasswordCandidatesOptions;
}

/**
 * Represents the {@link ZipDirectoryEntry} methods a {@link ZipFS} instance calls on its root directory.
 */
export interface ZipFS
  extends Pick<
    ZipDirectoryEntry,
    | "getChildByName"
    | "getChildren"
    | "addDirectory"
    | "addText"
    | "addBlob"
    | "addData64URI"
    | "addUint8Array"
    | "addHttpContent"
    | "addReadable"
    | "addFile"
    | "addFileSystemEntry"
    | "addFileSystemHandle"
    | "importBlob"
    | "importData64URI"
    | "importUint8Array"
    | "importHttpContent"
    | "importReadable"
    | "importZip"
    | "exportBlob"
    | "exportData64URI"
    | "exportUint8Array"
    | "exportWritable"
    | "exportFileSystemHandle"
    | "exportZip"
    | "getExportedSize"
    | "isPasswordProtected"
    | "checkPassword"
  > {}

/**
 * Represents a Filesystem instance.
 *
 * @example
 * Here is an example showing how to create and read a zip file containing a compressed text file:
 * ```
 * const TEXT_CONTENT = "Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh euismod tincidunt ut laoreet dolore magna aliquam erat volutpat.";
 * const FILENAME = "lorem.txt";
 * const BLOB = new Blob([TEXT_CONTENT], { type: zip.getMimeType(FILENAME) });
 * let zipFs = new zip.ZipFS();
 * zipFs.addBlob("lorem.txt", BLOB);
 * const zippedBlob = await zipFs.exportBlob();
 * zipFs = new zip.ZipFS();
 * await zipFs.importBlob(zippedBlob);
 * const firstEntry = zipFs.children[0];
 * const unzippedBlob = await firstEntry.getBlob(zip.getMimeType(firstEntry.name));
 * ```
 */
export class ZipFS {
  /**
   * The root directory.
   */
  root: ZipDirectoryEntry;
  /**
   * The array of all the {@link ZipEntry} instances indexed by {@link ZipEntry#id}.
   */
  entries: (ZipEntry | null)[];
  /**
   * The children of the root directory.
   */
  readonly children: ZipEntry[];
  /**
   * Removes a {@link ZipEntry} instance and its children. The root, and entries from a different
   * filesystem, a previous root or a rolled-back import are ignored.
   *
   * @param entry The {@link ZipEntry} instance to remove.
   */
  remove(entry: ZipEntry): void;
  /**
   * Moves a {@link ZipEntry} instance and its children into a {@link ZipDirectoryEntry} instance
   *
   * @remarks When a detached entry has a name such as `"a/b.txt"`, the move places `"b.txt"`
   * in the destination's `"a"` directory, creating that directory if necessary. Give a clone of
   * the root a name with {@link ZipEntry#rename} before moving it.
   *
   * @throws {@link ERR_INVALID_FS_ENTRY} if either entry belongs to a different filesystem,
   * a previous root or a rolled-back import.
   *
   * @throws {@link ERR_ENTRY_EXISTS} if another entry already occupies the destination path or
   * a file is used as a directory.
   *
   * @throws {@link ERR_UNSAFE_FILENAME} if the entry has no name, or if the destination is the root
   * and the first path component starts with a letter followed by a colon or with a backslash.
   *
   * @param entry The {@link ZipEntry} instance to move.
   * @param destination The {@link ZipDirectoryEntry} instance.
   */
  move(entry: ZipEntry, destination: ZipDirectoryEntry): void;
  /**
   * Returns a {@link ZipEntry} instance from its full filename
   *
   * @param fullname The full filename.
   * @returns The {@link ZipEntry} instance.
   */
  find(fullname: string): ZipEntry | undefined;
  /**
   * Returns a {@link ZipEntry} instance from the value of {@link ZipEntry#id}
   *
   * @param id The id of the {@link ZipEntry} instance.
   * @returns The {@link ZipEntry} instance.
   */
  getById(id: number): ZipEntry | undefined;
}

/**
 * The type of the filesystem.
 *
 * @deprecated Use {@link ZipFS} instead.
 */
export type FS = ZipFS;

/**
 * The Filesystem API.
 *
 * @deprecated Use the {@link ZipFS}, {@link ZipDirectoryEntry} and {@link ZipFileEntry} exports instead.
 */
export const fs: {
  /**
   * The Filesystem constructor.
   *
   * @deprecated Use {@link ZipFS} instead.
   */
  FS: typeof ZipFS;
  /**
   * The {@link ZipDirectoryEntry} constructor.
   *
   * @deprecated Use the {@link ZipDirectoryEntry} export instead.
   */
  ZipDirectoryEntry: typeof ZipDirectoryEntry;
  /**
   * The {@link ZipFileEntry} constructor.
   *
   * @deprecated Use the {@link ZipFileEntry} export instead.
   */
  ZipFileEntry: typeof ZipFileEntry;
};

// The error messages.
/**
 * HTTP range error
 */
export const ERR_HTTP_RANGE: string;
/**
 * HTTP status error (thrown by {@link HttpReader} when the server answers with a status other than 2xx, except
 * 416, which throws {@link ERR_HTTP_RANGE} instead)
 *
 * @remarks This message is a prefix: the status text, or the status code when the server sends none, is
 * appended to it, so it is matched with `String#startsWith` rather than with an equality test.
 */
export const ERR_HTTP_STATUS: string;
/**
 * HTTP resource changed while being read error
 */
export const ERR_HTTP_RESOURCE_CHANGED: string;
/**
 * Incomplete disk error
 *
 * @remarks Thrown by {@link SplitDataReader} when the data of a disk is shorter than its size, or when its size has
 * changed since the reader was initialized, e.g. because the download of a volume was truncated.
 */
export const ERR_INCOMPLETE_DISK: string;
/**
 * Zip format error
 */
export const ERR_BAD_FORMAT: string;
/**
 * End of Central Directory Record not found error
 */
export const ERR_EOCDR_NOT_FOUND: string;
/**
 * Zip64 End of Central Directory Locator not found error: the end of central directory record holds a Zip64
 * sentinel in its offset, size or disk number field but no Zip64 locator precedes it, or the locator does not
 * point at a Zip64 end of central directory record
 */
export const ERR_EOCDR_LOCATOR_ZIP64_NOT_FOUND: string;
/**
 * Central Directory not found error
 */
export const ERR_CENTRAL_DIRECTORY_NOT_FOUND: string;
/**
 * Local file header not found error
 *
 * @remarks Also thrown by {@link ZipWriter#appendZip} when a copied entry does not point at a local file header
 * (see {@link ZipWriterAppendZipOptions#filter}).
 */
export const ERR_LOCAL_FILE_HEADER_NOT_FOUND: string;
/**
 * Extra field Zip64 not found error
 *
 * @remarks
 * Raised by {@link ZipReader#getEntries} when the Zip64 extra field of a central directory record is missing or
 * too short to hold the values that the `0xFFFFFFFF` and `0xFFFF` sentinels of the record defer to it, since the
 * sizes and the offset of the entry have no other source. The same defect in a local file header is not fatal, because
 * the sizes of an entry are read from the central directory: {@link FileEntry#getData} reports it as
 * {@link WARNING_MALFORMED_EXTRA_FIELD} on {@link EntryMetaData#warnings}, and an entry without a data descriptor
 * keeps the sentinels as its local sizes, which the local file header check reports as
 * {@link WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES}, an error or a warning depending on
 * {@link ZipReaderOptions#strictness}. Also thrown by {@link ZipWriter#appendZip}, before anything is written,
 * when an entry to copy lacks the field (see {@link WARNING_MISSING_ZIP64_EXTRA_FIELD}).
 */
export const ERR_EXTRAFIELD_ZIP64_NOT_FOUND: string;
/**
 * Encrypted entry error
 */
export const ERR_ENCRYPTED: string;
/**
 * Unsupported encryption error. The raw bytes of a PKWARE Strong Encryption entry can be read with
 * `passThrough: true`, but {@link ZipWriter#add} with a source {@link ZipWriterAddDataOptions#entry}
 * and filesystem ZIP exports cannot recreate the encryption headers for those bytes.
 */
export const ERR_UNSUPPORTED_ENCRYPTION: string;
/**
 * Unsupported compression error
 */
export const ERR_UNSUPPORTED_COMPRESSION: string;
/**
 * Invalid codec definition error
 */
export const ERR_INVALID_CODEC_DEFINITION: string;
/**
 * Reserved compression method error
 */
export const ERR_RESERVED_COMPRESSION_METHOD: string;
/**
 * Invalid codec module error
 */
export const ERR_INVALID_CODEC_MODULE: string;
/**
 * Invalid CRC-32 checksum error, thrown when the {@link ZipReaderOptions#checkCrc32} option is set and the CRC-32
 * checksum of an entry does not match the value stored in the zip file.
 *
 * @remarks
 * When the inflater verifies the checksum itself, through a gzip trailer that zip.js builds from the stored
 * CRC-32 and uncompressed size, it rejects the trailer as a whole and its error is kept as the `cause`. A
 * stored uncompressed size larger than the data therefore raises this error too on that route, whereas a
 * stored size smaller than the data raises {@link ERR_INVALID_UNCOMPRESSED_SIZE} on every route. Bytes
 * trailing the DEFLATE stream, e.g. a wrong `compressedSize`, displace that trailer, and an inflater that
 * reports them only once the real trailer has been written, as the one of Node.js does, raises this error
 * in place of {@link ERR_INVALID_COMPRESSED_DATA}.
 */
export const ERR_INVALID_CRC32: string;
/**
 * Invalid authentication code error, thrown when the authentication code of an entry encrypted with AES does not
 * match the encrypted data, e.g. when the data was tampered or corrupted after the encryption.
 */
export const ERR_INVALID_AUTHENTICATION_CODE: string;
/**
 * Invalid uncompressed size error, thrown when an entry inflates to more bytes than its stored uncompressed size.
 *
 * @remarks
 * An entry encrypted with AES that stores no CRC-32 (AE-2) raises this error when it inflates to fewer bytes
 * as well, since the end of its data is told by the stored size alone, when it is inflated through a gzip
 * container: on a host whose native inflater lacks `"deflate-raw"`, when the bundled codec cannot take over
 * either, e.g. because its WASM module failed to load.
 */
export const ERR_INVALID_UNCOMPRESSED_SIZE: string;
/**
 * Invalid compressed data error, thrown when the codec rejects the compressed data of an entry.
 *
 * @remarks
 * The error is the same whatever inflates the data, and the error the codec raised is kept as its
 * `cause`: the `TypeError` of a native `DecompressionStream`, whose message depends on the engine,
 * or the error of the bundled WASM or pure-JS codec. An error raised while reading the data, e.g.
 * by the reader of the zip file or by the decryption of the entry, is not a codec failure and
 * reaches the caller unchanged.
 *
 * Bytes trailing a complete DEFLATE stream (e.g. a wrong `compressedSize`) are rejected by every
 * codec, the native `DecompressionStream` (on Node.js, with `ERR_TRAILING_JUNK_AFTER_STREAM_END`
 * as the `code` of the cause) and the bundled WASM and pure-JS codecs alike, except that with
 * {@link ZipReaderOptions#checkCrc32} set the native inflater of Node.js reports them as
 * {@link ERR_INVALID_CRC32}, see that error. Any data that is returned is always validated against
 * the entry's uncompressed size (and CRC when {@link ZipReaderOptions#checkCrc32} is set), so it is
 * never silently truncated.
 */
export const ERR_INVALID_COMPRESSED_DATA: string;
/**
 * Codec out of memory error, thrown when the codec of an entry cannot allocate the memory it needs, e.g. when
 * the fixed heap of the bundled WASM module is exhausted by too many entries processed concurrently in the same
 * scope.
 *
 * @remarks
 * The error the codec raised is kept as the `cause`. The failure is recognized by the `code` property of that
 * error, `"Z_MEM_ERROR"`, which the bundled WASM codec sets and the native `DecompressionStream` of Node.js
 * would set; a codec reporting the failure without it is reported as {@link ERR_INVALID_COMPRESSED_DATA} when
 * reading, or with its own error when writing. When writing, only a codec that fails to allocate its state is
 * reported with this error: a failure while compressing keeps the error of the codec. On a host whose native
 * codec lacks `"deflate-raw"`, a bundled codec that cannot allocate its state when the entry starts is not
 * reported either: the native codec takes over through a gzip container, unless `useCompressionStream` is
 * `false`.
 */
export const ERR_CODEC_OUT_OF_MEMORY: string;
/**
 * Invalid password error
 */
export const ERR_INVALID_PASSWORD: string;
/**
 * Duplicate entry error
 */
export const ERR_DUPLICATED_NAME: string;
/**
 * Invalid comment error
 */
export const ERR_INVALID_COMMENT: string;
/**
 * Invalid comment type error
 */
export const ERR_INVALID_COMMENT_TYPE: string;
/**
 * Invalid entry name error
 */
export const ERR_INVALID_ENTRY_NAME: string;
/**
 * Invalid entry comment error
 */
export const ERR_INVALID_ENTRY_COMMENT: string;
/**
 * Invalid entry comment type error
 */
export const ERR_INVALID_ENTRY_COMMENT_TYPE: string;
/**
 * Invalid date error
 */
export const ERR_INVALID_DATE: string;
/**
 * Invalid function option error
 *
 * @remarks
 * Thrown when an option expecting a function is given a value of another type: {@link ZipWriterConstructorOptions#encodeText},
 * {@link GetEntriesOptions#decodeText}, {@link ZipWriterConstructorOptions#createTempStream},
 * {@link ZipWriterCloseOptions#signCentralDirectory} and {@link GetEntriesOptions#decryptCentralDirectory}. It is also
 * thrown by {@link configure} for {@link Configuration#createWorker}, {@link Configuration#CompressionStream},
 * {@link Configuration#DecompressionStream}, {@link Configuration#CompressionStreamFallback} and
 * {@link Configuration#DecompressionStreamFallback}. A falsy value keeps meaning "use the default".
 */
export const ERR_INVALID_FUNCTION_OPTION: string;
/**
 * Invalid signal error
 *
 * @remarks
 * Thrown when the `signal` option is not an `AbortSignal`. The check accepts signals from other realms
 * by checking for `addEventListener()` and a boolean `aborted` property. A signal that has not yet
 * been aborted must also expose `removeEventListener()` so listeners can be released.
 */
export const ERR_INVALID_SIGNAL: string;
/**
 * Invalid maxWorkers error
 *
 * @remarks
 * Thrown by {@link configure} when {@link Configuration#maxWorkers} is not an integer greater than 0. A value lower than 1
 * used to deadlock {@link ZipWriter#add} for ever, since no entry could start and none could release the next one. Pass
 * {@link Configuration#useWebWorkers} set to `false` to compress and decompress data in the main thread instead.
 */
export const ERR_INVALID_MAX_WORKERS: string;
/**
 * Invalid baseURI error
 *
 * @remarks
 * Thrown by {@link configure} when {@link Configuration#baseURI} is neither falsy nor a string. A `URL` object used to be
 * accepted here, because `new URL(uri, baseURI)` stringifies its base, and then failed much later with a `DataCloneError`
 * the first time a web worker ran, since the base URL is posted to it. Unlike {@link Configuration#workerURI} and
 * {@link Configuration#wasmURI}, it cannot be a function: it is resolved before any URI is.
 */
export const ERR_INVALID_BASE_URI: string;
/**
 * Invalid URI error
 *
 * @remarks
 * Thrown by {@link configure} when {@link Configuration#workerURI} or {@link Configuration#wasmURI} is neither falsy, a string,
 * nor a function. A function is not called at that point, so what it returns is not validated here: one returning something
 * other than a string fails later and quietly, when loading the worker throws and the codecs fall back to the main thread.
 * A falsy value keeps meaning "no worker" and "no WebAssembly module", which is how the
 * entry points excluding them unset their URI.
 */
export const ERR_INVALID_URI: string;
/**
 * Invalid version error (thrown when the `version` or the `versionMadeBy` option is not an integer in the range 0..65535)
 */
export const ERR_INVALID_VERSION: string;
/**
 * Invalid extra field error
 */
export const ERR_INVALID_EXTRAFIELD: string;
/**
 * Invalid extra field type error
 */
export const ERR_INVALID_EXTRAFIELD_TYPE: string;
/**
 * Invalid extra field data type error
 */
export const ERR_INVALID_EXTRAFIELD_DATA_TYPE: string;
/**
 * Invalid extra field data error
 */
export const ERR_INVALID_EXTRAFIELD_DATA: string;
/**
 * Invalid encryption strength error
 */
export const ERR_INVALID_ENCRYPTION_STRENGTH: string;
/**
 * Unsupported encryption in USDZ files error
 */
export const ERR_UNSUPPORTED_ENCRYPTION_USDZ: string;
/**
 * Unsupported split zip file in USDZ files error
 */
export const ERR_UNSUPPORTED_SPLIT_USDZ: string;
/**
 * Unsupported encryption in pass-through entries error
 */
export const ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH: string;
/**
 * Invalid format error
 */
export const ERR_UNSUPPORTED_FORMAT: string;
/**
 * Split zip file error
 */
export const ERR_SPLIT_ZIP_FILE: string;
/**
 * Overlapping entry error
 *
 * @remarks Thrown by {@link FileEntry#getData} when the data of the entry overlaps the data of an entry already
 * read (see {@link ZipReaderOptions#checkOverlappingEntry}). The thrown error carries the other entry in its
 * `overlappingEntry` property. Also thrown by {@link ZipWriter#appendZip} when the data of a copied entry runs
 * into the next entry or into the central directory (see {@link ZipWriterAppendZipOptions#filter}).
 */
export const ERR_OVERLAPPING_ENTRY: string;
/**
 * Entry data out of bounds error
 *
 * @remarks Thrown by {@link FileEntry#getData} when the declared extent of the entry data (i.e. its offset plus
 * its compressed size) ends past the central directory or past the end of the zip file, whatever
 * {@link ZipReaderOptions#strictness} and {@link ZipReaderOptions#checkOverlappingEntry} are set to.
 */
export const ERR_ENTRY_DATA_OUT_OF_BOUNDS: string;
/**
 * Ambiguous archive error
 *
 * @remarks The thrown error carries a `reason` property describing the ambiguity: `"appended data"`,
 * `"prepended data"`, `"trailing central directory data"`, `"multiple end of central directory records"`,
 * `"mismatched central directory offset"`, `"mismatched zip64 end of central directory record"`,
 * `"duplicate filename"`, `"truncated comment"`, `"directory with data"`, `"mismatched unicode path"`,
 * `"mismatched disk numbers"`, `"missing encryption header"`, or, when
 * {@link ZipReaderOptions#checkLocalDirectory} compares the local header of an entry with its central
 * directory record, `"mismatched local file header (filename)"`,
 * `"mismatched local file header (general purpose bit flag)"`,
 * `"mismatched local file header (compression method)"` or
 * `"mismatched local file header (crc32 or sizes)"`.
 */
export const ERR_AMBIGUOUS_ARCHIVE: string;
/**
 * Encrypted central directory error
 *
 * @remarks Thrown when reading an archive using the Central Directory Encryption feature of the PKWARE Strong
 * Encryption Specification, which is not supported.
 */
export const ERR_ENCRYPTED_CENTRAL_DIRECTORY: string;
/**
 * Unsafe filename error
 *
 * @remarks Thrown when reading an archive containing an entry whose filename is rejected by
 * {@link GetEntriesOptions#filenameValidation}. The `{@link ZipDirectoryEntry}#add*()` methods,
 * {@link ZipEntry#rename} and {@link ZipFS#move} throw it when the name has no component other than
 * `"."` and empty strings, or starts at the root with a drive letter followed by a colon or with a
 * backslash. Adding or renaming an entry also rejects a `".."` component. Moving an entry preserves
 * such a component accepted by a tolerant import. The `{@link ZipDirectoryEntry}#import*()` methods
 * also reject files whose names contain only slashes and `"."` components or are empty.
 * The thrown error carries the offending name in its `filename` property.
 */
export const ERR_UNSAFE_FILENAME: string;
/**
 * Invalid strictness error (thrown when the `strictness` option is not `"strict"`, `"balanced"` or `"tolerant"`)
 */
export const ERR_INVALID_STRICTNESS: string;
/**
 * Invalid filenameValidation error (thrown when the `filenameValidation` option is not `"strict"`, `"balanced"` or `"tolerant"`)
 */
export const ERR_INVALID_FILENAME_VALIDATION: string;
/**
 * Invalid maxAppendedDataSize error (thrown when the `maxAppendedDataSize` option is not a number greater than or equal to 0)
 */
export const ERR_INVALID_MAX_APPENDED_DATA_SIZE: string;
/**
 * Unsupported 64-bit value error
 *
 * @remarks Thrown when a 64-bit size, offset, or entry count read from a zip file exceeds `Number.MAX_SAFE_INTEGER`,
 * instead of processing the value with a loss of precision. A local file header whose Zip64 extra field holds such a
 * value is not rejected, since the sizes of an entry are read from the central directory: the field is reported as
 * {@link WARNING_MALFORMED_EXTRA_FIELD} instead, see {@link ERR_EXTRAFIELD_ZIP64_NOT_FOUND}.
 */
export const ERR_UNSUPPORTED_UINT64: string;
/**
 * Iteration completed too soon error
 */
export const ERR_ITERATOR_COMPLETED_TOO_SOON: string;
/**
 * Undefined uncompressed size error
 */
export const ERR_UNDEFINED_UNCOMPRESSED_SIZE: string;
/**
 * Invalid uncompressedSize option error (the option must be a non-negative integer)
 */
export const ERR_INVALID_UNCOMPRESSED_SIZE_OPTION: string;
/**
 * Undefined compression method error
 */
export const ERR_UNDEFINED_COMPRESSION_METHOD: string;
/**
 * Undefined CRC32 error (thrown by {@link ZipWriter#add} when the {@link ZipWriterConstructorOptions#passThrough}
 * option is set and the {@link ZipWriterAddDataOptions#crc32} option is unset on an entry which stores a checksum)
 *
 * @remarks The checksum cannot be computed from data which is not decompressed, and every entry stores one except
 * an AES entry in AE-2 format, so writing the data as-is without declaring it would store a zero which other tools
 * reject. Copying an entry read with the {@link ZipReaderOptions#passThrough} option set to `"compressed"` from an
 * AE-2 source into an entry which is not AES-encrypted is therefore refused rather than written: that source
 * published no checksum to carry over.
 */
export const ERR_UNDEFINED_CRC32: string;
/**
 * Undetermined size error (thrown by {@link ZipFS#getExportedSize} and {@link ZipDirectoryEntry#getExportedSize}
 * when the size of the zip file cannot be computed before it is written)
 */
export const ERR_UNDETERMINED_SIZE: string;
/**
 * Undefined reader error
 *
 * @remarks Thrown when adding an entry with the {@link ZipWriterConstructorOptions#passThrough} option set to `true`
 * or to `"compressed"` and no Reader instance: the headers of such an entry describe its content verbatim and would declare content that
 * is not there. Directory entries are exempt, they have no content to write as-is.
 */
export const ERR_UNDEFINED_READER: string;
/**
 * Invalid reader error
 *
 * @remarks Thrown when the second argument of {@link ZipWriter#add} is neither a {@link Reader} instance, a
 * `ReadableStream` instance, nor an object exposing a `readable` property. A `Blob`, a string or a
 * `Uint8Array` must be wrapped in the matching Reader class, e.g. {@link BlobReader}, {@link TextReader}
 * or {@link Uint8ArrayReader}.
 */
export const ERR_INVALID_READER: string;
/**
 * Writer not initialized error
 */
export const ERR_WRITER_NOT_INITIALIZED: string;
/**
 * Invalid writer size error
 *
 * @remarks
 * Thrown when {@link WritableWriter#size} cannot be assigned, e.g. when it is a getter with no setter, a read-only
 * property or a frozen object. zip.js writes the number of bytes written into that property, so a writer refusing the
 * assignment used to fail with a bare `TypeError` from the engine, and only once the first entry had been written.
 */
export const ERR_WRITER_SIZE_NOT_WRITABLE: string;
/**
 * Zip file not empty error
 */
export const ERR_ZIP_NOT_EMPTY: string;
/**
 * An entry cannot be added or appended once {@link ZipWriter#close} starts preparing the central directory.
 */
export const ERR_ZIP_WRITER_CLOSED: string;
/**
 * Signature data exceeding 64KB error (see {@link ZipWriterCloseOptions#signCentralDirectory})
 */
export const ERR_INVALID_SIGNATURE_DATA: string;
/**
 * Invalid uid error (thrown when the `uid` option is not an integer in the range 0..2^32-1)
 */
export const ERR_INVALID_UID: string;
/**
 * Invalid gid error (thrown when the `gid` option is not an integer in the range 0..2^32-1)
 */
export const ERR_INVALID_GID: string;
/**
 * Invalid UNIX mode error (thrown when the `unixMode` option is not an integer in the range 0..65535)
 */
export const ERR_INVALID_UNIX_MODE: string;
/**
 * Invalid unixExtraFieldType error (thrown when the `unixExtraFieldType` option is not `"infozip"` or `"unix"`)
 */
export const ERR_INVALID_UNIX_EXTRA_FIELD_TYPE: string;
/**
 * Invalid UNIX uid/gid size error (thrown when `uid`/`gid` exceeds 65535 with `unixExtraFieldType` set to `"unix"`; use `"infozip"` for larger ids)
 */
export const ERR_INVALID_UNIX_ID_SIZE: string;
/**
 * Invalid msdosAttributesRaw error (thrown when the `msdosAttributesRaw` option is not an integer in the range 0..255)
 */
export const ERR_INVALID_MSDOS_ATTRIBUTES: string;
/**
 * Invalid externalFileAttributes error (thrown when the `externalFileAttributes` option is not a 32-bit integer; a
 * negative value, e.g. `0o100644 << 16`, is read as the unsigned integer with the same bits)
 */
export const ERR_INVALID_EXTERNAL_FILE_ATTRIBUTES: string;
/**
 * Invalid internalFileAttributes error (thrown when the `internalFileAttributes` option is not an integer in the range
 * 0..65535)
 */
export const ERR_INVALID_INTERNAL_FILE_ATTRIBUTES: string;
/**
 * Invalid msdosAttributes error (thrown when the `msdosAttributes` option is not an object with boolean flags)
 */
export const ERR_INVALID_MSDOS_DATA: string;
/**
 * Invalid directory attributes error (thrown when {@link ZipWriterConstructorOptions#externalFileAttributes},
 * {@link ZipWriterConstructorOptions#unixMode}, {@link ZipWriterConstructorOptions#msdosAttributes} or
 * {@link ZipWriterConstructorOptions#msdosAttributesRaw} describe a directory while a reader is passed to
 * {@link ZipWriter#add} and the entry is not a directory: the entry would be read back as a directory)
 */
export const ERR_INVALID_DIRECTORY_ATTRIBUTES: string;
/**
 * Invalid level error (thrown when the `level` option is not an integer in the range 0..9)
 */
export const ERR_INVALID_LEVEL: string;
/**
 * Invalid password error (thrown when the `password` option is not a string, or the `rawPassword` option is not a `Uint8Array`)
 *
 * @remarks A value of another type would silently produce an unencrypted archive, and a `rawPassword` passed as a string
 * would produce an archive that cannot be opened with the equivalent {@link ZipWriterConstructorOptions#password}. The
 * reader applies the same check, where a value of another type used to fail with the unrelated {@link ERR_ENCRYPTED} or
 * {@link ERR_INVALID_PASSWORD}.
 */
export const ERR_INVALID_PASSWORD_TYPE: string;
/**
 * Invalid passThrough option error (thrown by `{@link ZipDirectoryEntry}#export*()` and
 * {@link ZipDirectoryEntry#getExportedSize} when an entry would be written as-is without a known uncompressed size)
 *
 * @remarks The {@link ZipWriterConstructorOptions#passThrough} option describes the data returned by the Reader
 * instances, which the filesystem API creates itself. Use the {@link ZipReaderOptions#passThrough} option in the
 * {@link ZipDirectoryEntryExportOptions#readerOptions} option to export the entries imported from a zip file as-is,
 * or set the {@link ZipWriterAddDataOptions#uncompressedSize} option of each entry holding compressed data.
 */
export const ERR_INVALID_PASS_THROUGH: string;
/**
 * Invalid passThrough value error (thrown by {@link ZipReader#getEntries}, {@link FileEntry#getData} and
 * {@link ZipWriter#add} when the {@link ZipReaderOptions#passThrough} or the
 * {@link ZipWriterConstructorOptions#passThrough} option is neither a boolean, `"compressed"` nor unset)
 *
 * @remarks The option accepts a fixed set of values rather than any truthy one, because a misspelled string would
 * otherwise pass both codec stages through and produce an archive holding data which is not the data the caller
 * meant to write, with no error at any point.
 */
export const ERR_INVALID_PASS_THROUGH_VALUE: string;
/**
 * Unsupported passThrough value error (thrown by {@link ZipDirectoryEntry#importZip} and by
 * `{@link ZipDirectoryEntry}#export*()` when the {@link ZipReaderOptions#passThrough} option is set to
 * `"compressed"`)
 *
 * @remarks The filesystem API copies the entries of an imported zip file verbatim, forwarding the encryption
 * metadata of each source entry to the Writer. Data which has been decrypted but not decompressed would be written
 * under that metadata, i.e. an archive whose entries are marked encrypted over content which is not, so the value
 * is refused rather than accepted and mishandled. Use {@link FileEntry#getData} and {@link ZipWriter#add} directly
 * to decrypt an entry without decompressing it.
 */
export const ERR_UNSUPPORTED_PASS_THROUGH_VALUE: string;
/**
 * Invalid readerOptions error (thrown by `{@link ZipDirectoryEntry}#export*()`,
 * {@link ZipDirectoryEntry#getExportedSize} and {@link ZipDirectoryEntry#exportFileSystemHandle} when the
 * {@link ZipDirectoryEntryExportOptions#readerOptions} option is neither an object nor unset, and by
 * {@link ZipWriter#appendZip} for {@link ZipWriterAppendZipOptions#readerOptions})
 *
 * @remarks A value of another type was silently ignored: a password passed as a string instead of an object failed
 * with the unrelated {@link ERR_ENCRYPTED}, while the other options were dropped without any error. Note that an
 * unknown property of a `readerOptions` object is still ignored, as everywhere else in the API.
 */
export const ERR_INVALID_READER_OPTIONS: string;
/**
 * Invalid passwords error (thrown by `{@link ZipDirectoryEntry}#import*()`, `{@link ZipDirectoryEntry}#export*()`,
 * {@link ZipDirectoryEntry#exportFileSystemHandle} and `{@link ZipFileEntry}#get*()` when the
 * {@link PasswordCandidatesOptions#passwords} option is neither an array of strings nor unset)
 */
export const ERR_INVALID_PASSWORDS: string;
/**
 * Invalid requestPassword error (thrown by `{@link ZipDirectoryEntry}#import*()`, `{@link ZipDirectoryEntry}#export*()`,
 * {@link ZipDirectoryEntry#exportFileSystemHandle} and `{@link ZipFileEntry}#get*()` when the
 * {@link PasswordCandidatesOptions#requestPassword} option is neither a function nor unset, and when it returns a
 * value which is neither a string, `undefined` nor `null`)
 */
export const ERR_INVALID_REQUEST_PASSWORD: string;
/**
 * Invalid entry error (thrown by {@link ZipWriter#add} when the {@link ZipWriterAddDataOptions#entry} option is
 * neither an entry nor unset)
 */
export const ERR_INVALID_ENTRY: string;
/**
 * Locked last modification date error (thrown by {@link ZipWriter#add} when the date of an entry encrypted with
 * ZipCrypto is changed while it is copied with the {@link ZipWriterConstructorOptions#passThrough} option set, and
 * by `{@link ZipDirectoryEntry}#export*()` and {@link ZipDirectoryEntry#getExportedSize} when the date of such an
 * entry exported with {@link ZipReaderOptions#passThrough} set in
 * {@link ZipDirectoryEntryExportOptions#readerOptions} is changed)
 *
 * @remarks The ZipCrypto encryption header embeds a password verification byte derived from the time of the
 * entry: the encrypted data, copied as-is, only decrypts when the time in the rewritten headers still matches.
 * The error is thrown when the new date would prevent the entry from being decrypted; changes which keep the
 * verification byte intact, e.g. a change of the day only, are written normally.
 */
export const ERR_ZIP_CRYPTO_LAST_MOD_DATE: string;
/**
 * Entry already exists error (thrown by the filesystem API when adding an entry whose filename already exists)
 */
export const ERR_ENTRY_EXISTS: string;
/**
 * An entry or destination used to modify a filesystem belongs to a different tree or was
 * discarded by a failed import. Clones of current entries can still be attached with {@link ZipFS#move}.
 */
export const ERR_INVALID_FS_ENTRY: string;
/**
 * Duplicate imported entry error (thrown by `{@link ZipDirectoryEntry}#import*()` when two entries of the
 * zip file claim the same node of the tree and the {@link ZipDirectoryEntryImportOptions#duplicates} option
 * is set to `"throw"`)
 */
export const ERR_DUPLICATE_IMPORTED_ENTRY: string;
/**
 * Invalid duplicates option error
 */
export const ERR_INVALID_DUPLICATES: string;
/**
 * Readable stream already consumed error (thrown by the filesystem API when a readable stream is read more than once)
 */
export const ERR_READABLE_CONSUMED: string;
/**
 * Ancestor entry error (thrown by {@link ZipFS#move} and {@link ZipEntry#rename} when the destination is the
 * moved entry itself or one of its descendants, which would detach the moved subtree from the tree)
 */
export const ERR_ANCESTOR_ENTRY: string;
/**
 * Root directory move error (thrown by {@link ZipFS#move} when the entry being moved is the root of the
 * filesystem, which has no parent to be detached from)
 */
export const ERR_ROOT_DIRECTORY_NOT_MOVABLE: string;
/**
 * Target entry not a directory error (thrown by {@link ZipFS#move} when the destination entry is a file)
 */
export const ERR_TARGET_NOT_DIRECTORY: string;
/**
 * Parent entry not a directory error (thrown by the `add*()` methods of {@link ZipDirectoryEntry} when they are
 * called on an entry that is not a directory)
 */
export const ERR_PARENT_NOT_DIRECTORY: string;
/**
 * Aborted operation error (thrown by {@link FileEntry#getData}, {@link ZipWriter#add} and
 * {@link ZipDirectoryEntry#exportFileSystemHandle} when they are aborted via {@link ZipReaderOptions#signal} or
 * {@link ZipWriterAddDataOptions#signal} on platforms which do not support the `reason` argument of
 * `AbortController#abort()`)
 *
 * @remarks The reason passed by the caller is discarded by these platforms and cannot be recovered, so a
 * `DOMException` named `AbortError` carrying this message is thrown in its place.
 */
export const ERR_ABORTED: string;
/**
 * Unsupported context error (thrown when {@link createSyncAccessHandleTempStream} is used outside a dedicated worker)
 */
export const ERR_UNSUPPORTED_CONTEXT: string;
/**
 * Unsupported Crypto API error (thrown when writing encrypted entries while `crypto.getRandomValues` is unavailable)
 */
export const ERR_UNSUPPORTED_CRYPTO_API: string;
/**
 * Web worker startup timeout error (thrown when a web worker does not start in time, e.g. in browser extensions
 * disallowing workers; set `useWebWorkers` to `false` in {@link configure} to work around it)
 */
export const ERR_WORKER_STARTUP_TIMEOUT: string;
/**
 * Warning reason: the central directory records are not ordered by entry data position (see {@link ZipReader#warnings})
 */
export const WARNING_UNSORTED_CENTRAL_DIRECTORY: string;
/**
 * Warning reason: the low byte of the "version needed to extract" field of an entry exceeds the highest known
 * zip specification version (see {@link ZipReader#warnings})
 */
export const WARNING_UNKNOWN_VERSION: string;
/**
 * Warning reason: an entry has bit 5 of the general purpose bit flag set, i.e. declares compressed patched data
 * (see {@link ZipReader#warnings})
 */
export const WARNING_COMPRESSED_PATCHED_DATA: string;
/**
 * Warning reason: the extra field data of a record cannot be fully parsed, or one of its fields is ignored: an AES
 * extra field shorter than 7 bytes, or on a record that is not encrypted and whose compression method is not 99, and
 * the Zip64 extra field of a local file header that is missing behind the sentinels of the header, too short for
 * them, or holds a value above `Number.MAX_SAFE_INTEGER`.
 * The raw bytes stay available in `rawExtraField` (see {@link ZipReader#warnings} and {@link EntryMetaData#warnings})
 */
export const WARNING_MALFORMED_EXTRA_FIELD: string;
/**
 * Warning reason: the Zip64 end of central directory record carries extensible data the zip file does not use
 * (see {@link ZipReader#warnings})
 */
export const WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA: string;
/**
 * Warning reason: the zip file contains more than 65535 entries without Zip64, recovered from the 16-bit entry
 * count wrapped modulo 65536 (see {@link ZipReader#warnings})
 */
export const WARNING_WRAPPED_ENTRIES_COUNT: string;
/**
 * Warning reason: data is appended after the end of the zip file (see {@link ZipReader#warnings}); the reason of
 * {@link ERR_AMBIGUOUS_ARCHIVE} when the appended data exceeds {@link GetEntriesOptions#maxAppendedDataSize}
 */
export const WARNING_APPENDED_DATA: string;
/**
 * Warning reason: data is prepended before the zip file (see {@link ZipReader#warnings}); the reason of
 * {@link ERR_AMBIGUOUS_ARCHIVE} under `strictness: "strict"`. A first entry at offset four can follow
 * a split marker, so the offset alone does not trigger a warning.
 */
export const WARNING_PREPENDED_DATA: string;
/**
 * Warning reason: the data prepended before the zip file holds a central directory of its own, i.e. the zip file
 * is preceded by another archive rather than by an arbitrary prefix such as a self-extracting stub
 * (see {@link ZipReader#warnings})
 *
 * @remarks
 * Readers disagree on such files: zip.js reads the last archive, as Info-ZIP `unzip` and Python's `zipfile` do,
 * whereas 7-Zip reads the first one and reports the rest as data after the end of the archive. The archive is
 * therefore ambiguous, and the entries reported here may not be the entries another tool reports. It is always
 * accompanied by {@link WARNING_PREPENDED_DATA}, which alone does not distinguish this case from a benign prefix.
 * Use `strictness: "strict"` to reject these archives instead, at the cost of also rejecting benign prefixes.
 */
export const WARNING_PREPENDED_CENTRAL_DIRECTORY: string;
/**
 * Warning reason: data lies between the end of the central directory records and the end of central directory
 * record, either inside the declared central directory length or beyond it (see {@link ZipReader#warnings});
 * the reason of {@link ERR_AMBIGUOUS_ARCHIVE} under `strictness: "strict"`
 */
export const WARNING_TRAILING_CENTRAL_DIRECTORY_DATA: string;
/**
 * Warning reason: the end of central directory record stores a central directory offset that does not point at
 * the central directory actually found before it, so the archive was read from the directory found rather than
 * from the stored offset (see {@link ZipReader#warnings}); the reason of {@link ERR_AMBIGUOUS_ARCHIVE} under
 * `strictness: "strict"`
 *
 * @remarks
 * Such an archive is typically one written with absolute offsets for a prefix that is no longer there, e.g. a
 * self-extracting archive whose stub was removed, or one whose end of central directory record was damaged.
 * When the local file header of the first entry is found at the same shifted position only, the entries are
 * read from the shifted positions; otherwise the offsets stored in the central directory are used as they are.
 * A stored offset short of the directory whose entries are found at the shifted positions is diagnosed as
 * {@link WARNING_PREPENDED_DATA} instead.
 */
export const WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET: string;
/**
 * Warning reason: a central directory record holds the Zip64 sentinel in a size, offset or disk number field
 * but carries no Zip64 extra field resolving it (see {@link ZipReader#warnings}). The entry is listed, its
 * sizes and offset are unusable, and reading its data or copying it with {@link ZipWriter#appendZip} throws
 * {@link ERR_EXTRAFIELD_ZIP64_NOT_FOUND}; the other entries are unaffected. Under `strictness: "strict"`,
 * {@link ZipReader#getEntries} throws {@link ERR_EXTRAFIELD_ZIP64_NOT_FOUND} instead.
 */
export const WARNING_MISSING_ZIP64_EXTRA_FIELD: string;
/**
 * Warning reason: several entries share the same filename (see {@link ZipReader#warnings}); the reason of
 * {@link ERR_AMBIGUOUS_ARCHIVE} under `strictness: "strict"`
 */
export const WARNING_DUPLICATE_FILENAME: string;
/**
 * Warning reason: the comment of the zip file is declared longer than the data left in the file (see
 * {@link ZipReader#warnings}), so another reader may reject the zip file or look for its end elsewhere; the
 * reason of {@link ERR_AMBIGUOUS_ARCHIVE} under `strictness: "strict"`
 */
export const WARNING_TRUNCATED_COMMENT: string;
/**
 * Warning reason: the external attributes of an entry declare a directory, but its name does not end with `/` and
 * it holds data (see {@link ZipReader#warnings}), so another reader may extract it as a file; the reason of
 * {@link ERR_AMBIGUOUS_ARCHIVE} under `strictness: "strict"`
 */
export const WARNING_DIRECTORY_WITH_DATA: string;
/**
 * Warning reason: an entry has a Unicode Path extra field holding another name than the one that is read, either
 * because the filename is flagged as UTF-8, there are several fields, or its version is unknown (see
 * {@link ZipReader#warnings}). The field is ignored, but another reader may use it; the reason of
 * {@link ERR_AMBIGUOUS_ARCHIVE} under `strictness: "strict"`
 */
export const WARNING_MISMATCHED_UNICODE_PATH: string;
/**
 * Warning reason: the disk numbers or the number of entries on the disk, stored in the end of central directory
 * records, describe a split zip file while the zip file is not split, or the central directory or an entry starts on
 * a disk that follows the last one (see {@link ZipReader#warnings}). Another reader may reject the zip file or ignore its
 * central directory; the reason of {@link ERR_AMBIGUOUS_ARCHIVE} under `strictness: "strict"`
 */
export const WARNING_MISMATCHED_DISK_NUMBERS: string;
/**
 * Warning reason: the end of central directory record and its Zip64 counterpart disagree on a field stored in
 * both, the Zip64 locator does not point to the record that precedes it, or another Zip64 record is hidden in the
 * central directory, in the Zip64 extensible data or in the comment (see {@link ZipReader#warnings}); the reason of
 * {@link ERR_AMBIGUOUS_ARCHIVE} under `strictness: "strict"`
 */
export const WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY: string;
/**
 * Warning reason: more than one end of central directory record reaches the end of the file, so another reader
 * may select a different one and list different entries; the reason of {@link ERR_AMBIGUOUS_ARCHIVE} under
 * `strictness: "strict"` and `"balanced"`. `"tolerant"` reads the last record and reports the stale one as
 * {@link WARNING_TRAILING_CENTRAL_DIRECTORY_DATA}.
 *
 * @remarks
 * It is also the reason when the comment of the zip file holds a record that points to no central directory, e.g.
 * the one of an empty archive, which other readers may select: `"strict"` rejects the zip file, whereas
 * `"balanced"` and `"tolerant"` read it and deposit the warning (see {@link ZipReader#warnings}).
 */
export const WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY: string;
/**
 * Warning reason: the filename of the local file header, or its Unicode Path extra field, contradicts the central
 * directory; the reason of
 * {@link ERR_AMBIGUOUS_ARCHIVE} when {@link ZipReaderOptions#checkLocalDirectory} is enabled, and deposited on
 * {@link EntryMetaData#warnings} when {@link ZipReaderOptions#checkLocalFilename} is enabled while
 * {@link ZipReaderOptions#checkLocalDirectory} is disabled
 */
export const WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME: string;
/**
 * Warning reason: the general purpose bit flag of the local file header contradicts the central directory
 * (see {@link EntryMetaData#warnings}); the reason of {@link ERR_AMBIGUOUS_ARCHIVE} when
 * {@link ZipReaderOptions#checkLocalDirectory} is enabled. The entry is read as the central directory declares,
 * its encrypted flag included.
 */
export const WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG: string;
/**
 * Warning reason: the compression method of the local file header contradicts the central directory
 * (see {@link EntryMetaData#warnings}); the reason of {@link ERR_AMBIGUOUS_ARCHIVE} when
 * {@link ZipReaderOptions#checkLocalDirectory} is enabled
 */
export const WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD: string;
/**
 * Warning reason: the crc32 or the sizes of the local file header, or of the data descriptor when it is read
 * (see {@link ZipReaderOptions#checkOverlappingEntry}), contradict the central directory
 * (see {@link EntryMetaData#warnings}); the reason of {@link ERR_AMBIGUOUS_ARCHIVE} when
 * {@link ZipReaderOptions#checkLocalDirectory} is enabled
 *
 * @remarks Two cases are rejected only when {@link ZipReaderOptions#strictness} is `"strict"`, and are reported as
 * warnings otherwise: all these values are 0 in the local file header of an entry without a data descriptor, or one of
 * them is neither 0, nor `0xFFFFFFFF`, nor the value of the central directory in the local file header of an entry with
 * a data descriptor.
 */
export const WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES: string;
/**
 * Warning reason: the entry is encrypted but holds no data at all, not even the encryption header stored for an
 * empty file, so the password cannot be verified and the entry is read as an empty file with any password
 * (see {@link EntryMetaData#warnings}); the reason of {@link ERR_AMBIGUOUS_ARCHIVE} when
 * {@link ZipReaderOptions#strictness} is `"strict"`
 *
 * @remarks zip.js wrote the empty encrypted entries stored without compression this way before the version 2.28.0.
 */
export const WARNING_MISSING_ENCRYPTION_HEADER: string;
/**
 * Warning reason: no deflate codec is available, so the entry is stored instead of being compressed
 * (see {@link ZipWriter#warnings} and {@link EntryMetaData#compressionMethod})
 */
export const WARNING_COMPRESSION_UNAVAILABLE: string;
/**
 * Warning reason: the last modification date is outside the range the MS-DOS field can hold, i.e. before 1980
 * or after 2107, and no extra field carries the original value, so the date written is the nearest bound
 * (see {@link ZipWriter#warnings} and {@link EntryMetaData#lastModDate})
 *
 * @remarks {@link ZipWriterConstructorOptions#extendedTimestamp} is enabled by default and preserves the
 * original value, so this reason only appears when no extra field is left to carry it: when it and
 * {@link ZipWriterConstructorOptions#ntfsTimestamp} are both disabled, and also when the date falls outside
 * the range an extended timestamp can hold, 1901-12-13 to 2038-01-19, and `ntfsTimestamp` alone is disabled.
 */
export const WARNING_CLAMPED_LAST_MODIFICATION_DATE: string;
