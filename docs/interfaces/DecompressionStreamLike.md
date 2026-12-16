[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / DecompressionStreamLike

# Interface: DecompressionStreamLike

Represents a generic class decompressing data, e.g. the native `DecompressionStream` class.

## Remarks

The class is constructed with `(format, options)`, see [DecompressionStreamOptions](DecompressionStreamOptions.md). It can
declare a static `supportedFormats` property listing the formats it supports, e.g.
`["deflate-raw", "deflate64-raw"]`, which the library then reads instead of probing a format by constructing
the class. It can also declare a static `requiresModule` property set to `true` when it cannot be constructed
before the module the entry point loads is ready. The library then waits for the module, and uses
`DecompressionStream` instead when the module fails to load.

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
