[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ZipReader

# Class: ZipReader\<Type\>

Represents an instance used to read a zip file.

## Example

Here is an example showing how to read the text data of the first entry from a zip file:
```
// create a BlobReader to read with a ZipReader the zip from a Blob object
const reader = new zip.ZipReader(new zip.BlobReader(blob));

// get all entries from the zip
const entries = await reader.getEntries();
if (entries.length) {

  // get first entry content as text by using a TextWriter
  const text = await entries[0].getData(
    // writer
    new zip.TextWriter(),
    // options
    {
      onprogress: (index, max) => {
        // onprogress callback
      }
    }
  );
  // text contains the entry data as a String
  console.log(text);
}

// close the ZipReader
await reader.close();
```

## Type Parameters

### Type

`Type`

## Constructors

### Constructor

> **new ZipReader**\<`Type`\>(`reader`, `options?`): `ZipReader`\<`Type`\>

Creates the instance

#### Parameters

##### reader

`ReadableStream`\<`any`\> \| `ReadableStream`\<`any`\>[] \| [`ReadableReader`](../interfaces/ReadableReader.md) \| [`Reader`](Reader.md)\<`unknown`\>[] \| [`ReadableReader`](../interfaces/ReadableReader.md)[] \| [`Reader`](Reader.md)\<`Type`\>

The [Reader](Reader.md) instance used to read data.

##### options?

[`ZipReaderConstructorOptions`](../interfaces/ZipReaderConstructorOptions.md)

The options.

#### Returns

`ZipReader`\<`Type`\>

#### Remarks

Reading a zip file requires random access because the central directory located at the end of the
file is read first. A `ReadableStream` instance, or an object providing only a `readable` property
(e.g. a file handle), is therefore buffered entirely in memory when the instance is initialized. To
read a large seekable resource without buffering it, pass a custom [Reader](Reader.md) implementation
that reads the requested byte ranges directly, or a [BlobReader](BlobReader.md) wrapping a lazily-read `Blob`
instance when the runtime provides one, e.g. `await fs.openAsBlob(path)` on Node.js or `Bun.file(path)`
on Bun. See [Reader](Reader.md) for an example reading a `Deno.FsFile` with random access.

## Properties

### appendedData?

> `optional` **appendedData?**: `Uint8Array`\<`ArrayBufferLike`\>

The data appended after the zip file.

***

### comment

> **comment**: `Uint8Array`

The global comment of the zip file.

#### Remarks

Unlike [EntryMetaData#comment](../interfaces/EntryMetaData.md#comment), it is exposed as raw bytes because the zip format defines no
way to record its encoding: section 4.4.26 of the zip specification says nothing about it, and the
end of central directory record has neither a general purpose bit flag nor an extra field, so the
language encoding flag (see Appendix D - Language Encoding (EFS)) cannot apply to it. Decode it with
the encoding agreed with the producer of the zip file.

***

### digitalSignature?

> `optional` **digitalSignature?**: `Uint8Array`\<`ArrayBufferLike`\>

The data of the digital signature record of the central directory (see
[ZipWriterCloseOptions#signCentralDirectory](../interfaces/ZipWriterCloseOptions.md#signcentraldirectory)), if the zip file contains one.

#### Remarks

zip.js does not verify signatures. The signed data is the central directory records, read at
[ZipReader#directoryOffset](#directoryoffset), and it never includes the digital signature record itself. Some writers
(e.g. SecureZIP) store that record inside [ZipReader#directoryLength](#directorylength), so verifying the whole declared
range would always fail.

***

### directoryLength?

> `optional` **directoryLength?**: `number`

The length in bytes of the central directory as declared in the end of central directory record. Some
writers (e.g. SecureZIP) include the digital signature record in that length, so subtract
`6 + digitalSignature.length` from it when the record is stored inside the declared range.

***

### directoryOffset?

> `optional` **directoryOffset?**: `number`

The offset of the central directory in the zip file.

***

### prependedData?

> `optional` **prependedData?**: `Uint8Array`\<`ArrayBufferLike`\>

The data prepended before the zip file.

***

### warnings?

> `optional` **warnings?**: [`ArchiveWarning`](../interfaces/ArchiveWarning.md)[]

The non-fatal diagnostics deposited while reading the entries, replaced every time
[ZipReader#getEntries](#getentries) or [ZipReader#getEntriesGenerator](#getentriesgenerator) runs.

#### Remarks

A warning reports a characteristic of the zip file observed in data the parse had already read: depositing
one never costs additional I/O, and a well-formed zip file deposits none. Each
[ArchiveWarning#reason](../interfaces/ArchiveWarning.md#reason) value is deposited at most once per call, with
[ArchiveWarning#filename](../interfaces/ArchiveWarning.md#filename) naming the first entry it applies to when it applies to an entry.

Two kinds of reasons are deposited. Observations are always non-fatal: [WARNING\_UNSORTED\_CENTRAL\_DIRECTORY](../variables/WARNING_UNSORTED_CENTRAL_DIRECTORY.md),
[WARNING\_UNKNOWN\_VERSION](../variables/WARNING_UNKNOWN_VERSION.md) (the low byte of the "version needed to extract" field exceeds the highest
known zip specification version; the high byte is ignored because some writers store a host identifier in it),
[WARNING\_COMPRESSED\_PATCHED\_DATA](../variables/WARNING_COMPRESSED_PATCHED_DATA.md) (bit 5 of the general purpose bit flag),
[WARNING\_MALFORMED\_EXTRA\_FIELD](../variables/WARNING_MALFORMED_EXTRA_FIELD.md), [WARNING\_UNKNOWN\_ZIP64\_EXTENSIBLE\_DATA](../variables/WARNING_UNKNOWN_ZIP64_EXTENSIBLE_DATA.md),
[WARNING\_WRAPPED\_ENTRIES\_COUNT](../variables/WARNING_WRAPPED_ENTRIES_COUNT.md) and [WARNING\_PREPENDED\_CENTRAL\_DIRECTORY](../variables/WARNING_PREPENDED_CENTRAL_DIRECTORY.md) (the prepended data
holds a central directory of its own, i.e. another archive precedes this one and other readers may report
its entries instead). The other reasons are the checks that
`strictness: "strict"` rejects with [ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md): when the effective strictness tolerates
one of them and the evidence is already in hand, the same reason string is deposited as a warning instead —
[WARNING\_APPENDED\_DATA](../variables/WARNING_APPENDED_DATA.md), [WARNING\_PREPENDED\_DATA](../variables/WARNING_PREPENDED_DATA.md), [WARNING\_TRAILING\_CENTRAL\_DIRECTORY\_DATA](../variables/WARNING_TRAILING_CENTRAL_DIRECTORY_DATA.md),
[WARNING\_MISMATCHED\_CENTRAL\_DIRECTORY\_OFFSET](../variables/WARNING_MISMATCHED_CENTRAL_DIRECTORY_OFFSET.md), [WARNING\_DUPLICATE\_FILENAME](../variables/WARNING_DUPLICATE_FILENAME.md),
[WARNING\_TRUNCATED\_COMMENT](../variables/WARNING_TRUNCATED_COMMENT.md), [WARNING\_DIRECTORY\_WITH\_DATA](../variables/WARNING_DIRECTORY_WITH_DATA.md), [WARNING\_MISMATCHED\_UNICODE\_PATH](../variables/WARNING_MISMATCHED_UNICODE_PATH.md),
[WARNING\_MISMATCHED\_DISK\_NUMBERS](../variables/WARNING_MISMATCHED_DISK_NUMBERS.md) and [WARNING\_MISMATCHED\_ZIP64\_END\_OF\_CENTRAL\_DIRECTORY](../variables/WARNING_MISMATCHED_ZIP64_END_OF_CENTRAL_DIRECTORY.md).
[WARNING\_MULTIPLE\_END\_OF\_CENTRAL\_DIRECTORY](../variables/WARNING_MULTIPLE_END_OF_CENTRAL_DIRECTORY.md) is deposited when the comment of the zip file holds a record
that points to no central directory. When the record points to one, `"balanced"` rejects the zip file like
`"strict"`, and `"tolerant"` reads the last record and reports the stale one as
[WARNING\_TRAILING\_CENTRAL\_DIRECTORY\_DATA](../variables/WARNING_TRAILING_CENTRAL_DIRECTORY_DATA.md). [WARNING\_MISSING\_ZIP64\_EXTRA\_FIELD](../variables/WARNING_MISSING_ZIP64_EXTRA_FIELD.md) is deposited when an
entry cannot be read because its central directory record lacks a Zip64 extra field, and `"strict"` throws
[ERR\_EXTRAFIELD\_ZIP64\_NOT\_FOUND](../variables/ERR_EXTRAFIELD_ZIP64_NOT_FOUND.md) for it.

The warnings related to the local file header of an entry are deposited on
[EntryMetaData#warnings](../interfaces/EntryMetaData.md#warnings) when its data is read, not here.

## Methods

### \[asyncDispose\]()

> **\[asyncDispose\]**(): `Promise`\<`void`\>

Calls [ZipReader#close](#close), making the instance usable with `await using`

#### Returns

`Promise`\<`void`\>

#### Remarks

The method is only defined when the runtime provides `Symbol.asyncDispose`. Its declaration is
ignored by TypeScript versions that do not declare the symbol either, i.e. before 5.2 or without
the `esnext.disposable` library, so that the declarations of the library keep compiling there.

***

### close()

> **close**(): `Promise`\<`void`\>

Closes the zip file

#### Returns

`Promise`\<`void`\>

#### Remarks

It cancels the `ReadableStream` instances passed to the constructor when nothing has been read
from them, which are the only resources a ZipReader instance can hold. It does nothing otherwise: the
stream is already consumed once [ZipReader#getEntries](#getentries) has read the entries into memory, and the
[Reader](Reader.md) instances are never closed, they belong to the caller. The entries returned by
[ZipReader#getEntries](#getentries) can therefore still be read after calling it.

***

### getEntries()

> **getEntries**(`options?`): `Promise`\<[`Entry`](../type-aliases/Entry.md)[]\>

Returns all the entries in the zip file

#### Parameters

##### options?

[`ZipReaderGetEntriesOptions`](../interfaces/ZipReaderGetEntriesOptions.md)

The options.

#### Returns

`Promise`\<[`Entry`](../type-aliases/Entry.md)[]\>

A promise resolving to an `array` of [Entry](../type-aliases/Entry.md) instances.

***

### getEntriesGenerator()

> **getEntriesGenerator**(`options?`): `AsyncGenerator`\<[`Entry`](../type-aliases/Entry.md), `boolean`\>

Returns a generator used to iterate on all the entries in the zip file

#### Parameters

##### options?

[`ZipReaderGetEntriesOptions`](../interfaces/ZipReaderGetEntriesOptions.md)

The options.

#### Returns

`AsyncGenerator`\<[`Entry`](../type-aliases/Entry.md), `boolean`\>

An asynchronous generator of [Entry](../type-aliases/Entry.md) instances.

#### Remarks

Some checks need the whole central directory and are made after the last entry has been returned, e.g.
the detection of duplicate filenames or of prepended data when [GetEntriesOptions#strictness](../interfaces/ZipReaderGetEntriesOptions.md#strictness) is
`"strict"`. The zip file is accepted only once the iteration has ended without an error.
