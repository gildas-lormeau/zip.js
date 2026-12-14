[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ZipFileEntry

# Class: ZipFileEntry\<ReaderType, WriterType\>

Represents a file entry in the zip (Filesystem API).

## Remarks

A `{@link ZipFileEntry}#replace*()` method describes the entry with the content it is
given: it updates [ZipEntry#uncompressedSize](ZipEntry.md#uncompressedsize) and clears the pass-through state of an entry
imported with the [ZipReaderOptions#passThrough](../interfaces/ZipReaderOptions.md#passthrough) option, since the bytes copied verbatim are
gone. Replacing the content of an entry therefore keeps [ZipFS#getExportedSize](ZipFS.md#getexportedsize) exact.

## Extends

- [`ZipEntry`](ZipEntry.md)

## Type Parameters

### ReaderType

`ReaderType`

### WriterType

`WriterType`

## Constructors

### Constructor

> **new ZipFileEntry**\<`ReaderType`, `WriterType`\>(): `ZipFileEntry`\<`ReaderType`, `WriterType`\>

#### Returns

`ZipFileEntry`\<`ReaderType`, `WriterType`\>

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`constructor`](ZipEntry.md#constructor)

## Properties

### children

> **children**: [`ZipEntry`](ZipEntry.md)[]

The children of the entry.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`children`](ZipEntry.md#children)

***

### data?

> `optional` **data?**: [`EntryMetaData`](../interfaces/EntryMetaData.md)

The underlying [EntryMetaData](../interfaces/EntryMetaData.md) instance.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`data`](ZipEntry.md#data)

***

### directory

> **directory**: `void`

`void` for ZipFileEntry instances.

***

### id

> **id**: `number`

The ID of the instance.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`id`](ZipEntry.md#id)

***

### name

> **name**: `string`

The relative filename of the entry.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`name`](ZipEntry.md#name)

***

### options?

> `readonly` `optional` **options?**: [`ZipWriterAddDataOptions`](../interfaces/ZipWriterAddDataOptions.md)

The options applied to the entry when the zip file is exported.

#### Remarks

These are the options passed when the entry was added to the filesystem, updated by
[ZipEntry#setOptions](ZipEntry.md#setoptions). An entry imported from a zip file has none until
[ZipEntry#setOptions](ZipEntry.md#setoptions) is called.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`options`](ZipEntry.md#options)

***

### parent?

> `optional` **parent?**: [`ZipEntry`](ZipEntry.md)

The parent directory of the entry.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`parent`](ZipEntry.md#parent)

***

### reader

> **reader**: `ReadableStream`\<`any`\> \| `ReadableStream`\<`any`\>[] \| [`ReadableReader`](../interfaces/ReadableReader.md) \| [`Reader`](Reader.md)\<`unknown`\>[] \| [`ReadableReader`](../interfaces/ReadableReader.md)[] \| [`Reader`](Reader.md)\<`ReaderType`\>

The [Reader](Reader.md) instance used to read the content of the entry. For imported entries,
`get*()` releases any temporary blob after each read. The reader retains its size and can
read the entry again from the source ZIP. ZIP exports leave this property unchanged.

***

### uncompressedSize

> **uncompressedSize**: `number`

The uncompressed size of the content.

#### Remarks

It is the size of the raw compressed content when the entry has been imported with the
`passThrough` option set to `true`, since the entry holds the compressed data in that case. The
uncompressed size of the original entry remains available in [ZipEntry#data](ZipEntry.md#data). Overriding
`passThrough` for a read or export leaves the size established at import unchanged.

It is updated by the `{@link ZipFileEntry}#replace*()` methods, and it is `0` for an entry holding
a `ReadableStream` instance, whose size is only known once the entry has been read.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`uncompressedSize`](ZipEntry.md#uncompressedsize)

***

### ~~writer~~

> **writer**: `WritableStream`\<`any`\> \| [`WritableWriter`](../interfaces/WritableWriter.md) \| [`SplitDataWriterGenerator`](../type-aliases/SplitDataWriterGenerator.md) \| [`Writer`](Writer.md)\<`WriterType`\>

The [Writer](Writer.md) instance used to write the content of the entry.

#### Deprecated

The property is never set, its value is always `undefined`.

## Methods

### checkPassword()

> **checkPassword**(`password`, `options?`): `Promise`\<`boolean`\>

Tests the password on the entry and all children if any, returns `true` if the entry is not password protected

#### Parameters

##### password

`string`

##### options?

[`EntryGetDataOptions`](../interfaces/EntryGetDataOptions.md)

#### Returns

`Promise`\<`boolean`\>

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`checkPassword`](ZipEntry.md#checkpassword)

***

### clone()

> **clone**(`deepClone?`): [`ZipEntry`](ZipEntry.md)

Clones the entry

#### Parameters

##### deepClone?

`boolean`

`true` to clone all the descendants.

#### Returns

[`ZipEntry`](ZipEntry.md)

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`clone`](ZipEntry.md#clone)

***

### getArrayBuffer()

> **getArrayBuffer**(`options?`): `Promise`\<`ArrayBuffer`\>

Retrieves the content of the entry as an `ArrayBuffer` instance

#### Parameters

##### options?

[`ZipFileEntryGetDataOptions`](../interfaces/ZipFileEntryGetDataOptions.md)

The options.

#### Returns

`Promise`\<`ArrayBuffer`\>

A promise resolving to an `ArrayBuffer` instance.

***

### getBlob()

> **getBlob**(`mimeType?`, `options?`): `Promise`\<`Blob`\>

Retrieves the content of the entry as a `Blob` instance

#### Parameters

##### mimeType?

`string`

The MIME type of the content.

##### options?

[`ZipFileEntryGetDataOptions`](../interfaces/ZipFileEntryGetDataOptions.md)

The options.

#### Returns

`Promise`\<`Blob`\>

A promise resolving to a `Blob` instance.

***

### getData()

> **getData**\<`Type`\>(`writer`, `options?`): `Promise`\<`Type`\>

Retrieves the content of the entry via a [Writer](Writer.md) instance

#### Type Parameters

##### Type

`Type`

#### Parameters

##### writer

`WritableStream`\<`any`\> \| [`WritableWriter`](../interfaces/WritableWriter.md) \| [`SplitDataWriterGenerator`](../type-aliases/SplitDataWriterGenerator.md) \| [`Writer`](Writer.md)\<`unknown`\>

The [Writer](Writer.md) instance.

##### options?

[`ZipFileEntryGetDataOptions`](../interfaces/ZipFileEntryGetDataOptions.md)

The options.

#### Returns

`Promise`\<`Type`\>

A promise resolving to data associated to the [Writer](Writer.md) instance.

***

### getData64URI()

> **getData64URI**(`mimeType?`, `options?`): `Promise`\<`string`\>

Retrieves the content of the entry as as a Data URI `string` encoded in Base64

#### Parameters

##### mimeType?

`string`

The MIME type of the content.

##### options?

[`ZipFileEntryGetDataOptions`](../interfaces/ZipFileEntryGetDataOptions.md)

The options.

#### Returns

`Promise`\<`string`\>

A promise resolving to a Data URI `string` encoded in Base64.

***

### getFullname()

> **getFullname**(): `string`

Returns the full filename of the entry

#### Returns

`string`

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`getFullname`](ZipEntry.md#getfullname)

***

### getRelativeName()

> **getRelativeName**(`ancestor`): `string`

Returns the filename of the entry relative to a parent directory

#### Parameters

##### ancestor

[`ZipDirectoryEntry`](ZipDirectoryEntry.md)

#### Returns

`string`

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`getRelativeName`](ZipEntry.md#getrelativename)

***

### getText()

> **getText**(`encoding?`, `options?`): `Promise`\<`string`\>

Retrieves the text content of the entry as a `string`

#### Parameters

##### encoding?

`string`

The encoding of the text.

##### options?

[`ZipFileEntryGetDataOptions`](../interfaces/ZipFileEntryGetDataOptions.md)

The options.

#### Returns

`Promise`\<`string`\>

A promise resolving to a `string`.

***

### getUint8Array()

> **getUint8Array**(`options?`): `Promise`\<`Uint8Array`\<`ArrayBufferLike`\>\>

Retrieves the content of the entry as a `Uint8Array` instance

#### Parameters

##### options?

[`ZipFileEntryGetDataOptions`](../interfaces/ZipFileEntryGetDataOptions.md)

The options.

#### Returns

`Promise`\<`Uint8Array`\<`ArrayBufferLike`\>\>

A promise resolving to a `Uint8Array` instance.

***

### getWritable()

> **getWritable**(`writable?`, `options?`): `Promise`\<`WritableStream`\<`any`\>\>

Retrieves the content of the entry via a `WritableStream` instance

Unencrypted imported files and raw pass-through reads stream directly to the destination.
Discard partial output if a read fails, including a failure of the final CRC check.
Encrypted files are buffered during decryption so a failed attempt writes no data to the destination.

#### Parameters

##### writable?

`WritableStream`\<`any`\>

The `WritableStream` instance.

##### options?

[`ZipFileEntryGetDataOptions`](../interfaces/ZipFileEntryGetDataOptions.md)

The options.

#### Returns

`Promise`\<`WritableStream`\<`any`\>\>

A promise resolving to the `WritableStream` instance.

***

### isDescendantOf()

> **isDescendantOf**(`ancestor`): `boolean`

Tests if a [ZipDirectoryEntry](ZipDirectoryEntry.md) instance is an ancestor of the entry

#### Parameters

##### ancestor

[`ZipDirectoryEntry`](ZipDirectoryEntry.md)

The [ZipDirectoryEntry](ZipDirectoryEntry.md) instance.

#### Returns

`boolean`

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`isDescendantOf`](ZipEntry.md#isdescendantof)

***

### isPasswordProtected()

> **isPasswordProtected**(): `boolean`

Tests if the entry or any of its children is password protected

#### Returns

`boolean`

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`isPasswordProtected`](ZipEntry.md#ispasswordprotected)

***

### rename()

> **rename**(`name`): `void`

Set the name of the entry

#### Parameters

##### name

`string`

The new name of the entry.

#### Returns

`void`

#### Remarks

A name holding `"/"` is split into path components, like the name passed to a
`{@link ZipDirectoryEntry}#add*()` method, so it moves the entry into the directories it names,
creating them when they do not exist. Renaming an entry to the name it already has does nothing.
Renaming it onto an existing sibling throws an [ERR\_ENTRY\_EXISTS](../variables/ERR_ENTRY_EXISTS.md) error, and renaming it
into itself or into one of its descendants throws. A name that the
`{@link ZipDirectoryEntry}#add*()` methods of the parent directory reject, e.g. one holding a
`".."` component, or one starting with `"C:"` when the parent is the root, throws an
[ERR\_UNSAFE\_FILENAME](../variables/ERR_UNSAFE_FILENAME.md) error here too.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`rename`](ZipEntry.md#rename)

***

### replaceBlob()

> **replaceBlob**(`blob`): `void`

Replaces the content of the entry with a `Blob` instance

#### Parameters

##### blob

`Blob`

The `Blob` instance.

#### Returns

`void`

***

### replaceData64URI()

> **replaceData64URI**(`dataURI`): `void`

Replaces the content of the entry with a Data URI `string` encoded in Base64

#### Parameters

##### dataURI

`string`

The Data URI `string` encoded in Base64.

#### Returns

`void`

***

### replaceReadable()

> **replaceReadable**(`readable`): `void`

Replaces the content of the entry with a `ReadableStream` instance

#### Parameters

##### readable

`ReadableStream`

The `ReadableStream` instance.

#### Returns

`void`

#### Remarks

The size of a `ReadableStream` instance is unknown, so the entry reports an undetermined
size, like an entry added with [ZipDirectoryEntry#addReadable](ZipDirectoryEntry.md#addreadable). [ZipFS#getExportedSize](ZipFS.md#getexportedsize)
then throws an [ERR\_UNDETERMINED\_SIZE](../variables/ERR_UNDETERMINED_SIZE.md) error instead of returning a size it cannot predict.

***

### replaceText()

> **replaceText**(`text`): `void`

Replaces the content of the entry with a `string`

#### Parameters

##### text

`string`

The `string`.

#### Returns

`void`

***

### replaceUint8Array()

> **replaceUint8Array**(`array`): `void`

Replaces the content of the entry with a `Uint8Array` instance

#### Parameters

##### array

`Uint8Array`

The `Uint8Array` instance.

#### Returns

`void`

***

### setOptions()

> **setOptions**(`options`): `void`

Sets the options applied to the entry when the zip file is exported

#### Parameters

##### options

[`ZipWriterAddDataOptions`](../interfaces/ZipWriterAddDataOptions.md)

The options.

#### Returns

`void`

#### Remarks

The options are merged into [ZipEntry#options](ZipEntry.md#options), and an option set to `undefined` is removed
from it instead of being stored. They take precedence over the options passed to
`{@link ZipDirectoryEntry}#export*()` and over the metadata of the entry they were imported from,
exactly like the options passed when adding an entry to the filesystem.

A directory created implicitly from a path gets its own ZIP record when you give it metadata
such as a nonempty comment, a timestamp, permissions or extra fields. Removing the last such
option with `undefined` makes the directory implicit again. Compression settings and options
passed to the export method alone do not create directory records.

The options describing the data of an entry exported as-is, e.g.
[ZipWriterConstructorOptions#compressionMethod](../interfaces/ZipWriterConstructorOptions.md#compressionmethod) and
[ZipWriterAddDataOptions#uncompressedSize](../interfaces/ZipWriterAddDataOptions.md#uncompressedsize), are ignored: they are always the ones of the
original entry. The [ZipWriterAddDataOptions#directory](../interfaces/ZipWriterAddDataOptions.md#directory) option and the progress callbacks
are ignored as well. Invalid option values are reported when the zip file is exported.

#### Inherited from

[`ZipEntry`](ZipEntry.md).[`setOptions`](ZipEntry.md#setoptions)
