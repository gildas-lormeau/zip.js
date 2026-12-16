[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / CompressionStreamLike

# Interface: CompressionStreamLike

Represents a generic class compressing data, e.g. the native `CompressionStream` class.

## Remarks

The class is constructed with `(format, options)`, see [CompressionStreamOptions](CompressionStreamOptions.md). It can
declare a static `supportedFormats` property listing the formats it supports, e.g. `["deflate-raw", "gzip"]`,
which the library then reads instead of probing a format by constructing the class. It can also declare a
static `requiresModule` property set to `true` when it cannot be constructed before the module the entry point
loads is ready. The library then waits for the module, uses `CompressionStream` instead when the module fails
to load, and constructs the class with the `"gzip"` format in order to read the CRC-32 of the data from the
trailer, so the class must support that format.

## Extends

- [`TransformStreamLike`](TransformStreamLike.md)

## Properties

### readable

> **readable**: `ReadableStream`

The readable stream.

#### Inherited from

[`TransformStreamLike`](TransformStreamLike.md).[`readable`](TransformStreamLike.md#readable)

***

### writable

> **writable**: `WritableStream`

The writable stream.

#### Inherited from

[`TransformStreamLike`](TransformStreamLike.md).[`writable`](TransformStreamLike.md#writable)
