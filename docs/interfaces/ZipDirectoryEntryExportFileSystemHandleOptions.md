[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ZipDirectoryEntryExportFileSystemHandleOptions

# Interface: ZipDirectoryEntryExportFileSystemHandleOptions

Represents the options passed to [ZipDirectoryEntry#exportFileSystemHandle](../classes/ZipDirectoryEntry.md#exportfilesystemhandle) and [ZipFS#exportFileSystemHandle](../classes/ZipFS.md#exportfilesystemhandle).

## Remarks

The [ZipReaderOptions#preventClose](ZipReaderOptions.md#preventclose) option is ignored: the export owns the writable of each
file it creates and must close it for the data to be written.

## Extends

- [`EntryGetDataOptions`](EntryGetDataOptions.md).[`PasswordCandidatesOptions`](PasswordCandidatesOptions.md)

## Properties

### checkAmbiguity?

> `optional` **checkAmbiguity?**: `boolean`

`true` to throw an [ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md) error when calling [FileEntry#getData](FileEntry.md#getdata) if the local
file header of the entry disagrees with its central directory record in a way that could make other tools
(e.g. streaming readers based on local file headers) interpret the entry differently. This detects mismatched
filenames, general purpose bit flags (encryption, data descriptor and language encoding flags), compression
methods, CRC-32 checksums and sizes. The extra fields are not compared because the zip specification allows
them to differ. A local file header whose CRC-32 checksum and sizes are all zero without the data descriptor
flag is tolerated, because some streaming writers leave these fields blank. When the entry has a data
descriptor, its CRC-32 checksum and sizes are compared with the central directory record instead, provided
the descriptor is read, i.e. when [ZipReaderOptions#checkOverlappingEntry](ZipReaderOptions.md#checkoverlappingentry) is set.

This is the boolean form of [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness): `true` means `"strict"` and `false` means
any value but `"strict"`. When both options are set, the value passed to [FileEntry#getData](FileEntry.md#getdata) takes
precedence over the value passed to the constructor of [ZipReader](../classes/ZipReader.md), and `strictness` takes precedence
over `checkAmbiguity` when both are set at the same level. `false` downgrades an inherited `"strict"` value
to `"balanced"` and leaves an inherited `"tolerant"` value unchanged.

#### Default Value

```ts
false
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkAmbiguity`](EntryGetDataOptions.md#checkambiguity)

***

### checkAuthenticationCode?

> `optional` **checkAuthenticationCode?**: `boolean`

`true` to verify the authentication code of entries encrypted with AES. The verification detects encrypted
data tampered or corrupted after the encryption.

#### Default Value

```ts
true
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkAuthenticationCode`](EntryGetDataOptions.md#checkauthenticationcode)

***

### checkCrc32?

> `optional` **checkCrc32?**: `boolean`

`true` to verify the CRC-32 checksum of the entry against the value stored in the zip file. The verification
is run on the decompressed data and covers the whole read pipeline. It also applies to entries encrypted with
AES in AE-1 format. It is skipped for entries in AE-2 format because they store a zeroed CRC-32 value.

#### Default Value

```ts
false
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkCrc32`](EntryGetDataOptions.md#checkcrc32)

***

### checkLocalDirectory?

> `optional` **checkLocalDirectory?**: `boolean`

`true` to reject the entry with an [ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md) error when its local file header
disagrees with its central directory record while calling [FileEntry#getData](FileEntry.md#getdata), `false` to deposit
the differences on [EntryMetaData#warnings](EntryMetaData.md#warnings) instead. When [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness) is
`"strict"`, `false` also prevents [ZipReader#getEntries](../classes/ZipReader.md#getentries) from reading the local file headers of the
directories. This is the entry-level half of
[ZipReaderOptions#checkAmbiguity](ZipReaderOptions.md#checkambiguity), exposed on its own so it can be enabled without the archive-level
checks and disabled without giving up the rest of [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness). It is the only way to
validate the local file headers of a self-extracting archive, since
[GetEntriesOptions#checkAmbiguity](ZipReaderGetEntriesOptions.md#checkambiguity) rejects prepended data outright.

`true` compares the filename as well, like [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness) set to `"strict"`; `false`
compares everything except the filename, like `"tolerant"`. Set
[ZipReaderOptions#checkLocalFilename](ZipReaderOptions.md#checklocalfilename) to control the filename comparison on its own. An explicit
value takes precedence over the strictness default at every level.

#### Default Value

`true` when [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness) is `"strict"` or `"balanced"`, `false` when
it is `"tolerant"`.

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkLocalDirectory`](EntryGetDataOptions.md#checklocaldirectory)

***

### checkLocalFilename?

> `optional` **checkLocalFilename?**: `boolean`

`true` to compare the filename of the local file header with the one of the central directory record when
calling [FileEntry#getData](FileEntry.md#getdata), `false` to leave the filename out of that comparison.

Comparing the filename costs one extra read per entry whenever the local file header carries no extra
field, which is why it is left out below [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness) set to `"strict"`. This option
selects what is compared without changing whether a difference throws or warns, which
[ZipReaderOptions#checkLocalDirectory](ZipReaderOptions.md#checklocaldirectory) decides. It is therefore the only way to obtain
[WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_FILENAME](../variables/WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME.md) as a warning, with
`{ checkLocalFilename: true, checkLocalDirectory: false }`, and the only way to keep every other check of
`"strict"` without paying the extra read, with `{ checkLocalFilename: false, strictness: "strict" }`.

#### Default Value

the value of [ZipReaderOptions#checkLocalDirectory](ZipReaderOptions.md#checklocaldirectory) when it is set, otherwise `true`
when [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness) is `"strict"` and `false` when it is `"balanced"` or
`"tolerant"`.

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkLocalFilename`](EntryGetDataOptions.md#checklocalfilename)

***

### checkOverlappingEntry?

> `optional` **checkOverlappingEntry?**: `boolean`

`true` to throw an [ERR\_OVERLAPPING\_ENTRY](../variables/ERR_OVERLAPPING_ENTRY.md) error when calling [FileEntry#getData](FileEntry.md#getdata) if the entry
 overlaps with another entry on which [FileEntry#getData](FileEntry.md#getdata) has already been called (with the option
`checkOverlappingEntry` or  `checkOverlappingEntryOnly` set to `true`).

#### Remarks

When the option is not set, an entry whose header or compressed data overlaps another entry already read
without the option is rejected with the same error, unless [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness) is
`"tolerant"`. Without this check, a small zip file could store many entries sharing the same compressed data
and expand it once per entry. The data descriptors are not read in this case, so they are not part of the
comparison. Set the option to `true` to include them, or to `false` to read overlapping entries, e.g. in a
zip file storing identical files only once.

#### Default Value

`undefined`, i.e. the check ignores the data descriptors and is disabled when
[ZipReaderOptions#strictness](ZipReaderOptions.md#strictness) is `"tolerant"`.

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkOverlappingEntry`](EntryGetDataOptions.md#checkoverlappingentry)

***

### checkOverlappingEntryOnly?

> `optional` **checkOverlappingEntryOnly?**: `boolean`

`true` to throw an [ERR\_OVERLAPPING\_ENTRY](../variables/ERR_OVERLAPPING_ENTRY.md) error when calling [FileEntry#getData](FileEntry.md#getdata) if the entry
 overlaps with another entry on which [FileEntry#getData](FileEntry.md#getdata) has already been called (with the option
`checkOverlappingEntry` or  `checkOverlappingEntryOnly` set to `true`) without trying to read the content of the
entry.

[FileEntry#arrayBuffer](FileEntry.md#arraybuffer) and the entries of [ZipReaderStream](../classes/ZipReaderStream.md) always return the content, the option is
the same as [ZipReaderOptions#checkOverlappingEntry](ZipReaderOptions.md#checkoverlappingentry) for them.

#### Default Value

```ts
false
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkOverlappingEntryOnly`](EntryGetDataOptions.md#checkoverlappingentryonly)

***

### checkPasswordOnly?

> `optional` **checkPasswordOnly?**: `boolean`

`true` to check only if the password is valid.

The option is ignored by [FileEntry#arrayBuffer](FileEntry.md#arraybuffer) and by the entries of [ZipReaderStream](../classes/ZipReaderStream.md), which always
return the content.

#### Default Value

```ts
false
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkPasswordOnly`](EntryGetDataOptions.md#checkpasswordonly)

***

### ~~checkSignature?~~

> `optional` **checkSignature?**: `boolean`

`true` to check the CRC-32 checksum of the entry.

#### Deprecated

Use [ZipReaderOptions#checkCrc32](ZipReaderOptions.md#checkcrc32) instead.

#### Default Value

```ts
false
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`checkSignature`](EntryGetDataOptions.md#checksignature)

***

### concurrent?

> `optional` **concurrent?**: `boolean`

`true` to write independent files concurrently instead of one after another.
Up to [Configuration#maxWorkers](Configuration.md#maxworkers) files can be open for writing at once across
all directories in this export. The limit applies even when web workers are disabled.

When an entry fails, the entries still in flight are cancelled and the ones not started yet are
skipped, so a failed export stops as early as it does when writing one file after another. An
entry whose write has already been requested may still be created, because the File System
Access API cannot cancel a pending `getFileHandle` or `getDirectoryHandle` call.

#### Default Value

```ts
false
```

***

### filter?

> `optional` **filter?**: (`entry`) => `boolean` \| `Promise`\<`boolean`\>

The function called for each entry of the tree to decide whether it is written.

It receives the [ZipEntry](../classes/ZipEntry.md) instance and the entry is written when it returns (or resolves to)
`true`. The entries are visited in tree order, parents first, and every call completes before any file
or directory is created.

#### Parameters

##### entry

[`ZipEntry`](../classes/ZipEntry.md)

The entry of the tree.

#### Returns

`boolean` \| `Promise`\<`boolean`\>

`true` to write the entry.

#### Remarks

Leaving out a directory leaves out its whole subtree, which is not visited and not created. The entries
left out are not read and not counted by the `total` of [EntryDataOnprogressOptions#onprogress](EntryDataOnprogressOptions.md#onprogress).
The tree itself is left unchanged.

A value which is neither a function nor unset throws an [ERR\_INVALID\_FUNCTION\_OPTION](../variables/ERR_INVALID_FUNCTION_OPTION.md) error.

***

### passThrough?

> `optional` **passThrough?**: `boolean` \| `"compressed"`

`true` to read the data as-is without decompressing it and without decrypting it, `"compressed"` to decrypt
it without decompressing it.

#### Remarks

The codecs run in a fixed order, the data is decrypted and then decompressed, so this option selects how
many of these two stages are skipped rather than which one. `"compressed"` therefore returns the data of the
entry still compressed but no longer encrypted, and it is the only way to obtain it: the value `true` returns
the stored bytes, which are still encrypted, and an unset value returns the content itself. Reading an entry
which is not encrypted gives the same result with `true` and with `"compressed"`.

Since the encryption is undone, `"compressed"` needs the [ZipReaderOptions#password](ZipReaderOptions.md#password) option and
throws an [ERR\_INVALID\_PASSWORD](../variables/ERR_INVALID_PASSWORD.md) error when it is wrong, whereas `true` never looks at the password.
The [ZipReaderOptions#checkAuthenticationCode](ZipReaderOptions.md#checkauthenticationcode) option applies as well. The
[ZipReaderOptions#checkCrc32](ZipReaderOptions.md#checkcrc32) option does not, since the CRC32 of the entry describes its
content and the content is not decompressed.

Two entries holding the same content encrypted with two different passwords differ when they are read with
`true`, because the salt is drawn per entry. Read with `"compressed"` they are identical when the content was
compressed identically, i.e. with the same engine, the same compression level and the same options, which
is what makes it possible to detect duplicate encrypted entries without decompressing them. Equal
compressed data implies equal content, but different compressed data does not imply different content.

A value which is neither a boolean, `"compressed"` nor unset throws an [ERR\_INVALID\_PASS\_THROUGH\_VALUE](../variables/ERR_INVALID_PASS_THROUGH_VALUE.md)
error. The filesystem API copies entries verbatim and only accepts a boolean, see
[ERR\_UNSUPPORTED\_PASS\_THROUGH\_VALUE](../variables/ERR_UNSUPPORTED_PASS_THROUGH_VALUE.md).

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`passThrough`](EntryGetDataOptions.md#passthrough)

***

### password?

> `optional` **password?**: `string`

The password used to decrypt the content of the entry.

It is encoded in UTF-8. The zip format does not define the encoding of ZipCrypto passwords: use
[ZipReaderOptions#rawPassword](ZipReaderOptions.md#rawpassword) for files created with another encoding, e.g. by old DOS or Windows
tools.

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`password`](EntryGetDataOptions.md#password)

***

### passwords?

> `optional` **passwords?**: `string`[]

The passwords tried in order, after the [ZipReaderOptions#password](ZipReaderOptions.md#password) option and the
passwords already accepted by another entry of the same imported zip file. An empty string is
ignored.

When every candidate fails, the entry raises an [ERR\_INVALID\_PASSWORD](../variables/ERR_INVALID_PASSWORD.md) error whose `cause` is
the error raised by the last candidate, unless the [PasswordCandidatesOptions#requestPassword](PasswordCandidatesOptions.md#requestpassword)
option is set.

A value which is neither an array of strings nor unset throws an [ERR\_INVALID\_PASSWORDS](../variables/ERR_INVALID_PASSWORDS.md)
error.

#### Inherited from

[`PasswordCandidatesOptions`](PasswordCandidatesOptions.md).[`passwords`](PasswordCandidatesOptions.md#passwords)

***

### preventClose?

> `optional` **preventClose?**: `boolean`

`true` to prevent closing of [WritableWriter#writable](WritableWriter.md#writable) when calling [FileEntry#getData](FileEntry.md#getdata).

#### Remarks

For [FileEntry#getData](FileEntry.md#getdata) and [ZipFileEntry#getData](../classes/ZipFileEntry.md#getdata), a successful read closes a
caller-supplied writable stream. A failed read aborts it with the read error, even if no bytes
were written. Setting this option to `true` prevents both actions.
[ZipReaderOptions#checkPasswordOnly](ZipReaderOptions.md#checkpasswordonly) and [ZipReaderOptions#checkOverlappingEntryOnly](ZipReaderOptions.md#checkoverlappingentryonly) leave
the caller's stream untouched with [FileEntry#getData](FileEntry.md#getdata). [ZipFileEntry#getData](../classes/ZipFileEntry.md#getdata) ignores them
and writes the content.

Writers that return data, such as [BlobWriter](../classes/BlobWriter.md) and [TextWriter](../classes/TextWriter.md), manage their own
streams and ignore this option. If the read fails before any output, the same writer can be
used for another attempt. After a partial write, use a fresh writer.

#### Default Value

```ts
false
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`preventClose`](EntryGetDataOptions.md#preventclose)

***

### rawPassword?

> `optional` **rawPassword?**: `Uint8Array`\<`ArrayBufferLike`\>

The password used to decrypt the content of the entry (raw).

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`rawPassword`](EntryGetDataOptions.md#rawpassword)

***

### readerOptions?

> `optional` **readerOptions?**: `Omit`\<[`ZipReaderConstructorOptions`](ZipReaderConstructorOptions.md), `"passThrough"`\> & `object` & [`PasswordCandidatesOptions`](PasswordCandidatesOptions.md)

The options passed to the Reader instances.

#### Type Declaration

##### passThrough?

> `optional` **passThrough?**: `boolean`

#### Remarks

These options override the ones passed at the top level. The [ZipReaderOptions#password](ZipReaderOptions.md#password)
option can be set here or at the top level, unlike [ZipDirectoryEntryExportOptions](ZipDirectoryEntryExportOptions.md) where
the top-level password encrypts the exported zip file instead.

A value which is neither an object nor unset throws an [ERR\_INVALID\_READER\_OPTIONS](../variables/ERR_INVALID_READER_OPTIONS.md) error.

***

### signal?

> `optional` **signal?**: `AbortSignal`

The `AbortSignal` instance used to cancel decompression. When passed to the [ZipReader](../classes/ZipReader.md)
constructor, it also applies to entry listing.

A signal already aborted when the operation starts rejects it with [ERR\_ABORTED](../variables/ERR_ABORTED.md) as the
reason of the `AbortError`, or with `signal.reason` when it is set, without relying on the
`signal` option of `pipeTo` that the oldest supported engines ignore. A signal aborted while the
entry is being read rejects the operation as well, whether its compressed data is still being
consumed or its content still being written; on those engines, the content is written to the end
before the operation is rejected.

An operation waiting for a [Reader](../classes/Reader.md) or for a free web worker is rejected without waiting any longer. A
pending call to [Reader#readUint8Array](../classes/Reader.md#readuint8array) is not cancelled, e.g. the HTTP request it has sent: use
[HttpRangeOptions#fetch](HttpRangeOptions.md#fetch) to pass the signal to the request.

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`signal`](EntryGetDataOptions.md#signal)

***

### strictness?

> `optional` **strictness?**: `"balanced"` \| `"strict"` \| `"tolerant"`

How tolerant the reader should be when the local file header of an entry disagrees with its central
directory record.

- `"strict"`: compare the filename, the general purpose bit flag, the compression method, the CRC-32
checksum and the sizes, and throw an [ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md) error on any difference. Also throw it
when an encrypted entry to decrypt holds no data (see [WARNING\_MISSING\_ENCRYPTION\_HEADER](../variables/WARNING_MISSING_ENCRYPTION_HEADER.md)).
- `"balanced"`: compare everything except the filename, and throw on any difference.
- `"tolerant"`: compare everything except the filename, and deposit the differences on
[EntryMetaData#warnings](EntryMetaData.md#warnings) instead of throwing.

Every field except the filename is read from the local file header anyway, to locate the entry data, so
the comparison `"balanced"` performs reads no additional bytes. Comparing the filename reads the filename
bytes as well, which costs one extra read per entry whenever the local file header carries no extra field
— the common case in practice, and the reason the filename is left out below `"strict"`. Use
[ZipReaderOptions#checkLocalDirectory](ZipReaderOptions.md#checklocaldirectory) to request or suppress the whole comparison explicitly, and
[ZipReaderOptions#checkLocalFilename](ZipReaderOptions.md#checklocalfilename) to include or exclude the filename on its own.

#### Default Value

```ts
"balanced"
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`strictness`](EntryGetDataOptions.md#strictness)

***

### useCompressionStream?

> `optional` **useCompressionStream?**: `boolean`

`true` to use the native API `CompressionStream`/`DecompressionStream` to compress/decompress data.

When compressing, the native API is only used when `level` is undefined or equal to 6, see [ZipWriterConstructorOptions#level](ZipWriterConstructorOptions.md#level).

#### Default Value

```ts
true
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`useCompressionStream`](EntryGetDataOptions.md#usecompressionstream)

***

### useWebWorkers?

> `optional` **useWebWorkers?**: `boolean`

`true` to use web workers to compress/decompress data in non-blocking background processes.

#### Default Value

```ts
true
```

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`useWebWorkers`](EntryGetDataOptions.md#usewebworkers)

## Methods

### onend()?

> `optional` **onend**(`computedSize`): `void` \| `Promise`\<`void`\>

The function called when ending compression/decompression.

#### Parameters

##### computedSize

`number`

The total number of bytes (computed).

#### Returns

`void` \| `Promise`\<`void`\>

An empty promise or `undefined`.

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`onend`](EntryGetDataOptions.md#onend)

***

### onprogress()?

> `optional` **onprogress**(`progress`, `total`): `void` \| `Promise`\<`void`\>

The function called during compression/decompression.

#### Parameters

##### progress

`number`

The current progress in bytes.

##### total

`number`

The total number of bytes.

#### Returns

`void` \| `Promise`\<`void`\>

An empty promise or `undefined`.

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`onprogress`](EntryGetDataOptions.md#onprogress)

***

### onstart()?

> `optional` **onstart**(`total`): `void` \| `Promise`\<`void`\>

The function called when starting compression/decompression.

#### Parameters

##### total

`number`

The total number of bytes.

#### Returns

`void` \| `Promise`\<`void`\>

An empty promise or `undefined`.

#### Inherited from

[`EntryGetDataOptions`](EntryGetDataOptions.md).[`onstart`](EntryGetDataOptions.md#onstart)

***

### requestPassword()?

> `optional` **requestPassword**(`entry`, `error?`): `string` \| `Promise`\<`string` \| `null` \| `undefined`\> \| `null` \| `undefined`

The function asked for a password when every candidate has failed, or when there is none. It is
called with the entry being read and with the error raised by the last candidate, which is
`undefined` when no candidate was tried, and it can return a promise, e.g. when it prompts the user.

A string is tried on the entry, and the function is called again when it fails, with the
[ERR\_INVALID\_PASSWORD](../variables/ERR_INVALID_PASSWORD.md) error. `undefined` or `null` gives up: the entry raises an
[ERR\_INVALID\_PASSWORD](../variables/ERR_INVALID_PASSWORD.md) error whose `cause` is the error raised by the last candidate, or an
[ERR\_ENCRYPTED](../variables/ERR_ENCRYPTED.md) error when no candidate was tried. A value of another type throws an
[ERR\_INVALID\_REQUEST\_PASSWORD](../variables/ERR_INVALID_REQUEST_PASSWORD.md) error. The
function is not called for the entries whose password is already known, nor for an entry using
PKWARE Strong Encryption.

When several entries are read concurrently, e.g. by `{@link ZipDirectoryEntry}#export*()` with the
[ZipWriterConstructorOptions#bufferedWrite](ZipWriterConstructorOptions.md#bufferedwrite) option, only one call is pending at a time: the
other entries wait for its answer and try it before asking themselves. Cancelling the whole
operation from the function is done with the [ZipReaderOptions#signal](ZipReaderOptions.md#signal) option, since giving
up fails the entry being read only.

A value which is neither a function nor unset throws an [ERR\_INVALID\_REQUEST\_PASSWORD](../variables/ERR_INVALID_REQUEST_PASSWORD.md)
error.

#### Parameters

##### entry

[`FileEntry`](FileEntry.md)

The entry being read.

##### error?

`Error`

The error raised by the last candidate, `undefined` when no candidate was tried.

#### Returns

`string` \| `Promise`\<`string` \| `null` \| `undefined`\> \| `null` \| `undefined`

The password to try, or `undefined` to give up.

#### Inherited from

[`PasswordCandidatesOptions`](PasswordCandidatesOptions.md).[`requestPassword`](PasswordCandidatesOptions.md#requestpassword)
