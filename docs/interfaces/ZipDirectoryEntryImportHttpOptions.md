[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ZipDirectoryEntryImportHttpOptions

# Interface: ZipDirectoryEntryImportHttpOptions

Represents the options passed to [ZipDirectoryEntry#importHttpContent](../classes/ZipDirectoryEntry.md#importhttpcontent).

## Extends

- [`ZipDirectoryEntryImportOptions`](ZipDirectoryEntryImportOptions.md).[`HttpOptions`](HttpOptions.md)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkAmbiguity`](ZipReaderOptions.md#checkambiguity)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkAuthenticationCode`](ZipReaderOptions.md#checkauthenticationcode)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkCrc32`](ZipReaderOptions.md#checkcrc32)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkLocalDirectory`](ZipReaderOptions.md#checklocaldirectory)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkLocalFilename`](ZipReaderOptions.md#checklocalfilename)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkOverlappingEntry`](ZipReaderOptions.md#checkoverlappingentry)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkOverlappingEntryOnly`](ZipReaderOptions.md#checkoverlappingentryonly)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkPasswordOnly`](ZipReaderOptions.md#checkpasswordonly)

***

### checkResourceChanges?

> `optional` **checkResourceChanges?**: `boolean`

`true` to throw an [ERR\_HTTP\_RESOURCE\_CHANGED](../variables/ERR_HTTP_RESOURCE_CHANGED.md) error when the `ETag`, `Last-Modified` or total size headers
returned by a range request differ from the ones returned by the first range request, i.e. when the resource has
been modified while being read. Headers missing from the responses are ignored, note that `Access-Control-Expose-Headers`
must include them when the resource is fetched cross-origin.

#### Default Value

```ts
true
```

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`checkResourceChanges`](HttpOptions.md#checkresourcechanges)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`checkSignature`](ZipReaderOptions.md#checksignature)

***

### combineSizeEocd?

> `optional` **combineSizeEocd?**: `boolean`

`true` to read the end of the archive with the same request that gives its size, and to serve the later reads
landing in that range from the response instead of requesting them again, make sure beforehand that the server
supports a suffix range request.

The request asks for the last 65,557 bytes, which is how far back the reader scans for the end of central directory
record, so it fetches nothing the reader was not going to read anyway. An archive shorter than that is fetched
whole, and reading it then costs a single request.

#### Default Value

```ts
false
```

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`combineSizeEocd`](HttpOptions.md#combinesizeeocd)

***

### commentEncoding?

> `optional` **commentEncoding?**: `string`

The encoding of the comment of the entry.

The option is ignored when the general purpose bit 11 is set in the header of the entry, and valid
UTF-8 is detected when the option is not set, see [GetEntriesOptions#filenameEncoding](GetEntriesOptions.md#filenameencoding).

#### Inherited from

[`GetEntriesOptions`](GetEntriesOptions.md).[`commentEncoding`](GetEntriesOptions.md#commentencoding)

***

### decodeText?

> `optional` **decodeText?**: (`value`, `encoding`, `type`) => `string` \| `undefined`

The function called for decoding the filename and the comment of the entry.

#### Parameters

##### value

`Uint8Array`

The raw text value.

##### encoding

`string`

The encoding of the text.

##### type

`"filename"` \| `"comment"`

The type of the decoded text, `"filename"` or `"comment"`.

#### Returns

`string` \| `undefined`

The decoded text value or `undefined` if the raw text value should be decoded by zip.js.

#### Inherited from

[`GetEntriesOptions`](GetEntriesOptions.md).[`decodeText`](GetEntriesOptions.md#decodetext)

***

### decryptCentralDirectory?

> `optional` **decryptCentralDirectory?**: (`data`, `encryptionInfo?`) => `Uint8Array`\<`ArrayBufferLike`\> \| `PromiseLike`\<`Uint8Array`\<`ArrayBufferLike`\>\>

The function called for decrypting the central directory when it is encrypted (see the Strong Encryption
Specification in the ZIP format specification). Without this function, reading such an archive throws an
[ERR\_ENCRYPTED\_CENTRAL\_DIRECTORY](../variables/ERR_ENCRYPTED_CENTRAL_DIRECTORY.md) error. zip.js provides the encrypted data and the related metadata
but does not implement the decryption itself.

#### Parameters

##### data

`Uint8Array`

The raw data stored in place of the central directory, i.e. the decryption header followed by
the encrypted (and possibly compressed) central directory, as stored in the zip file.

##### encryptionInfo?

[`DirectoryEncryptionInfo`](DirectoryEncryptionInfo.md)

The encryption metadata read from the Zip64 end of central directory record, or
`undefined` if the zip file does not contain a version 2 record.

#### Returns

`Uint8Array`\<`ArrayBufferLike`\> \| `PromiseLike`\<`Uint8Array`\<`ArrayBufferLike`\>\>

The decrypted and decompressed central directory records.

#### Inherited from

[`GetEntriesOptions`](GetEntriesOptions.md).[`decryptCentralDirectory`](GetEntriesOptions.md#decryptcentraldirectory)

***

### duplicates?

> `optional` **duplicates?**: `"throw"` \| `"keep-first"` \| `"keep-last"`

The policy applied when two entries of the imported zip file claim the same node of the tree

#### Remarks

The tree indexes the entries by path, whereas a zip file stores a flat list of filenames, so two
entries can claim one node: they can hold the same filename, hold filenames differing only by the
path components ignored when building the tree (e.g. `"a/b.txt"` and `"./a/b.txt"`), or one can be
a file and the other a directory holding it (e.g. `"a"` and `"a/b.txt"`).

`"throw"` refuses the zip file with an [ERR\_DUPLICATE\_IMPORTED\_ENTRY](../variables/ERR_DUPLICATE_IMPORTED_ENTRY.md) error, whose
`cause.entry` property holds the [EntryMetaData](EntryMetaData.md) instance of the entry that could not be
imported. The filesystem is left unchanged, i.e. the entries imported before the error are
removed and the content held before the import is restored.

`"keep-first"` ignores the entry claiming a node already taken, and `"keep-last"` replaces the
entry holding the node, which is the behavior of most zip tools. The entries that do not collide
are imported in both cases.

When both entries are directory records, `"keep-last"` replaces the record held by the node and keeps
the entries already imported below it, which belong to the node rather than to either record. A
directory record claiming a node created implicitly by the entries below it is not a collision, it is
the record that node was missing.

A file claiming a node already holding a directory is the one collision that also drops entries that
did not collide: `"keep-last"` replaces the directory with the file, and the entries below it go with
it, since a file node cannot hold them. `"keep-first"` keeps the directory and its entries and ignores
the file instead, so the two policies are mirrors of each other for that shape.

The policy applies to the entries kept by [ZipDirectoryEntryImportOptions#filter](ZipDirectoryEntryImportOptions.md#filter) only: an entry
left out claims no node, so it collides with nothing, and `"keep-first"` keeps the first entry that the
filter let through.

#### Default Value

```ts
"throw"
```

#### Inherited from

`ZipDirectoryEntryImportHttpOptions`.[`duplicates`](#duplicates)

***

### extractAppendedData?

> `optional` **extractAppendedData?**: `boolean`

`true` to extract the appended data into [ZipReader#appendedData](../classes/ZipReader.md#appendeddata).

#### Default Value

```ts
false
```

#### Inherited from

[`ZipReaderConstructorOptions`](ZipReaderConstructorOptions.md).[`extractAppendedData`](ZipReaderConstructorOptions.md#extractappendeddata)

***

### extractPrependedData?

> `optional` **extractPrependedData?**: `boolean`

`true` to extract the prepended data into [ZipReader#prependedData](../classes/ZipReader.md#prependeddata).

#### Default Value

```ts
false
```

#### Inherited from

[`ZipReaderConstructorOptions`](ZipReaderConstructorOptions.md).[`extractPrependedData`](ZipReaderConstructorOptions.md#extractprependeddata)

***

### filenameEncoding?

> `optional` **filenameEncoding?**: `string`

The encoding of the filename of the entry.

The option is ignored when the general purpose bit 11 is set in the header of the entry: such a
filename is always decoded as UTF-8. It is only read when the bit is not set. When the option is not
set either, a filename holding bytes outside ASCII is decoded as UTF-8 if they form valid UTF-8, since
many writers store UTF-8 without setting the bit (macOS Archive Utility, `ditto`, the macOS build of
Info-ZIP `zip`, Java 6), and as IBM Code Page 437 otherwise. Set the option to decode such filenames
as another legacy encoding instead.

#### Inherited from

[`GetEntriesOptions`](GetEntriesOptions.md).[`filenameEncoding`](GetEntriesOptions.md#filenameencoding)

***

### filenameValidation?

> `optional` **filenameValidation?**: `"balanced"` \| `"strict"` \| `"tolerant"`

How strictly the filename of each entry should be validated. A rejected name throws an
[ERR\_UNSAFE\_FILENAME](../variables/ERR_UNSAFE_FILENAME.md) error carrying the offending name in its `filename` property.

- `"strict"`: reject the names rejected by `"balanced"`, plus the names that do not map cleanly to a file
path, i.e. empty names, names containing an empty path component (e.g. `"a//b.txt"`) or one made only of
dots and spaces (e.g. `"."`, `"..."` or `".. "`), and names containing a NUL character.
- `"balanced"`: reject names that would escape the directory they are extracted into, i.e. names containing
a `".."` path component delimited by slashes or by backslashes (e.g. `"..\\file.txt"`, which a Windows host
resolves as a parent directory), and absolute names, i.e. names starting with `"/"`, with a drive letter
(e.g. `"C:/file.txt"`) or with a backslash (root-relative and UNC paths on Windows).
- `"tolerant"`: never reject a name.

A backslash is otherwise not interpreted as a path separator: it is a valid filename character on UNIX
systems, and it also occurs as the trail byte of legitimate double-byte filenames (e.g. CP932) decoded with
another charset.

Names are validated, never rewritten: the filename reported for an entry is the one its central directory
record stores, decoded, or the one of its Unicode Path extra field when the entry carries a valid one (see
[EntryMetaData#extraFieldUnicodePath](EntryMetaData.md#extrafieldunicodepath)), and the bytes of the record stay available in
[EntryMetaData#rawFilename](EntryMetaData.md#rawfilename). The name validated is that final name.

#### Default Value

The value of [GetEntriesOptions#strictness](ZipReaderGetEntriesOptions.md#strictness).

#### Inherited from

[`GetEntriesOptions`](GetEntriesOptions.md).[`filenameValidation`](GetEntriesOptions.md#filenamevalidation)

***

### filter?

> `optional` **filter?**: (`entry`) => `boolean` \| `Promise`\<`boolean`\>

The function called for each entry of the zip file to decide whether it is imported.

It receives the entry read from the central directory and the entry is imported when it returns (or
resolves to) `true`. The function can read the data of the entry with [FileEntry#getData](FileEntry.md#getdata) to decide,
with the [ZipReaderOptions#password](ZipReaderOptions.md#password) option of the import when the entry is encrypted.

#### Parameters

##### entry

[`Entry`](../type-aliases/Entry.md)

The entry read from the zip file.

#### Returns

`boolean` \| `Promise`\<`boolean`\>

`true` to import the entry.

#### Remarks

The entries left out never reach the [ZipDirectoryEntryImportOptions#duplicates](ZipDirectoryEntryImportOptions.md#duplicates) policy, so an
entry can be replaced by leaving it out and adding its replacement afterwards.

A zip file stores a flat list of filenames, where a directory record is optional and may come after the
entries below it, so leaving out a directory entry does not leave out the files below it: filter them on
their filename instead. The parent directories of an imported file are still created when the zip file
holds no record for them, as without the option.

A value which is neither a function nor unset throws an [ERR\_INVALID\_FUNCTION\_OPTION](../variables/ERR_INVALID_FUNCTION_OPTION.md) error.

#### Inherited from

[`ZipDirectoryEntryImportOptions`](ZipDirectoryEntryImportOptions.md).[`filter`](ZipDirectoryEntryImportOptions.md#filter)

***

### forceRangeRequests?

> `optional` **forceRangeRequests?**: `boolean`

`true` to always use `Range` headers when fetching data.

#### Default Value

```ts
false
```

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`forceRangeRequests`](HttpOptions.md#forcerangerequests)

***

### headers?

> `optional` **headers?**: `Iterable`\<\[`string`, `string`\], `any`, `any`\> \| `Map`\<`string`, `string`\>

The HTTP headers.

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`headers`](HttpOptions.md#headers)

***

### maxAppendedDataSize?

> `optional` **maxAppendedDataSize?**: `number`

The maximum number of bytes tolerated after the zip structure before the archive is rejected. Defaults to
`0` when [GetEntriesOptions#strictness](ZipReaderGetEntriesOptions.md#strictness) is `"strict"`, `65535` when it is `"balanced"`, and `Infinity`
when it is `"tolerant"`.

An explicit value takes precedence over the strictness default at every level, so it can loosen `"strict"`
or reintroduce a rejection under `"tolerant"`. It also bounds how far back the end of central directory
record is searched for, so a value smaller than the amount of data actually appended surfaces an
[ERR\_EOCDR\_NOT\_FOUND](../variables/ERR_EOCDR_NOT_FOUND.md) error when the record lies beyond the searched region and an
[ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md) error otherwise.

#### Inherited from

[`GetEntriesOptions`](GetEntriesOptions.md).[`maxAppendedDataSize`](GetEntriesOptions.md#maxappendeddatasize)

***

### maximumRangeSize?

> `optional` **maximumRangeSize?**: `number`

The maximum size in bytes of the range requests sent to read the data of an entry. The data is
read with as many range requests as necessary, each response body being streamed, so that the
size of a request never depends on the size of the entry.

#### Remarks

Because response bodies are streamed with backpressure, this value does not bound how much data
is buffered in memory; it bounds the byte span, and therefore the lifetime, of each individual
range request. Smaller windows keep each request short-lived, which avoids the idle or duration
timeouts enforced by servers, CDNs and proxies when a slow consumer holds a connection open, and
avoids relying on the server honoring very large ranges. Set it to `Infinity` to disable windowing
and read each entry with a single range request covering its whole remaining length.

#### Default Value

```ts
16777216
```

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`maximumRangeSize`](HttpOptions.md#maximumrangesize)

***

### normalizeFilename?

> `optional` **normalizeFilename?**: (`filename`) => `string` \| `undefined`

The function called for normalizing the filename of each entry, e.g. to repair the names rejected by
[GetEntriesOptions#filenameValidation](GetEntriesOptions.md#filenamevalidation).

It is called with the decoded filename, after [GetEntriesOptions#decodeText](GetEntriesOptions.md#decodetext) and after a valid Unicode
Path extra field (see [EntryMetaData#extraFieldUnicodePath](EntryMetaData.md#extrafieldunicodepath)) has replaced the name, and before the name
is validated, so a name it fails to repair is still rejected. The returned name becomes the name of the entry:
it is used to detect directory entries by their trailing `"/"`, and to detect duplicate filenames when
[GetEntriesOptions#checkAmbiguity](ZipReaderGetEntriesOptions.md#checkambiguity) is set, so two names normalized into the same name are reported as
an [ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md) error instead of silently shadowing each other. The raw filename remains
available in [EntryMetaData#rawFilename](EntryMetaData.md#rawfilename).

#### Parameters

##### filename

`string`

The decoded filename.

#### Returns

`string` \| `undefined`

The normalized filename or `undefined` to keep the decoded filename.

#### Inherited from

[`GetEntriesOptions`](GetEntriesOptions.md).[`normalizeFilename`](GetEntriesOptions.md#normalizefilename)

***

### passThrough?

> `optional` **passThrough?**: `boolean`

`true` to import the entries of the zip file as-is, without decompressing and decrypting them

#### Remarks

Only a boolean, where [ZipReaderOptions#passThrough](ZipReaderOptions.md#passthrough) also takes `"compressed"`: the
filesystem copies each entry through a writer, which has nowhere to put content that is still
compressed. `"compressed"` throws an [ERR\_UNSUPPORTED\_PASS\_THROUGH\_VALUE](../variables/ERR_UNSUPPORTED_PASS_THROUGH_VALUE.md) error.

#### Inherited from

[`ZipDirectoryEntryImportOptions`](ZipDirectoryEntryImportOptions.md).[`passThrough`](ZipDirectoryEntryImportOptions.md#passthrough)

***

### password?

> `optional` **password?**: `string`

The password used to decrypt the content of the entry.

It is encoded in UTF-8. The zip format does not define the encoding of ZipCrypto passwords: use
[ZipReaderOptions#rawPassword](ZipReaderOptions.md#rawpassword) for files created with another encoding, e.g. by old DOS or Windows
tools.

#### Inherited from

[`ZipReaderOptions`](ZipReaderOptions.md).[`password`](ZipReaderOptions.md#password)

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

[`ZipDirectoryEntryImportOptions`](ZipDirectoryEntryImportOptions.md).[`passwords`](ZipDirectoryEntryImportOptions.md#passwords)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`preventClose`](ZipReaderOptions.md#preventclose)

***

### preventHeadRequest?

> `optional` **preventHeadRequest?**: `boolean`

`true` to prevent using `HEAD` HTTP request in order the get the size of the content.
`false` to explicitly use `HEAD`, this is useful in case of CORS where `Access-Control-Expose-Headers: Content-Range` is not returned by the server.

Leaving it unset is not the same as setting it to `false` when [HttpOptions#useRangeHeader](HttpOptions.md#userangeheader) or
[HttpOptions#forceRangeRequests](HttpOptions.md#forcerangerequests) is set: the size is then read from a ranged `GET` request instead, and
only an explicit `false` restores the `HEAD` request.

#### Default Value

false, and `true` when [HttpOptions#useRangeHeader](HttpOptions.md#userangeheader) or [HttpOptions#forceRangeRequests](HttpOptions.md#forcerangerequests) is set

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`preventHeadRequest`](HttpOptions.md#preventheadrequest)

***

### rawPassword?

> `optional` **rawPassword?**: `Uint8Array`\<`ArrayBufferLike`\>

The password used to decrypt the content of the entry (raw).

#### Inherited from

[`ZipReaderOptions`](ZipReaderOptions.md).[`rawPassword`](ZipReaderOptions.md#rawpassword)

***

### signal?

> `optional` **signal?**: `AbortSignal`

Cancels listing and importing entries. Cancellation restores the previous tree and rejects
with the abort reason unchanged. This signal does not apply to subsequent reads of the
imported entries. A signal passed to the constructor of a [ZipReader](../classes/ZipReader.md) given to
[ZipDirectoryEntry#importZip](../classes/ZipDirectoryEntry.md#importzip) is different: it cancels the import when this option is not
set, and it keeps applying to the reads of the entries, as for any [ZipReader](../classes/ZipReader.md).

The import does not yield to the event loop between entries. An application that must repaint
its progress or handle a user's cancellation during a very large import can pass an asynchronous
[ZipDirectoryEntryImportOptions#filter](ZipDirectoryEntryImportOptions.md#filter) that awaits a timer from time to time.

#### Inherited from

[`ZipDirectoryEntryImportOptions`](ZipDirectoryEntryImportOptions.md).[`signal`](ZipDirectoryEntryImportOptions.md#signal)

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

[`ZipReaderOptions`](ZipReaderOptions.md).[`strictness`](ZipReaderOptions.md#strictness)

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

[`WorkerConfiguration`](WorkerConfiguration.md).[`useCompressionStream`](WorkerConfiguration.md#usecompressionstream)

***

### useRangeHeader?

> `optional` **useRangeHeader?**: `boolean`

`true` to use `Range` headers when fetching data from servers returning `Accept-Ranges` headers.

#### Default Value

```ts
false
```

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`useRangeHeader`](HttpOptions.md#userangeheader)

***

### useWebWorkers?

> `optional` **useWebWorkers?**: `boolean`

`true` to use web workers to compress/decompress data in non-blocking background processes.

#### Default Value

```ts
true
```

#### Inherited from

[`WorkerConfiguration`](WorkerConfiguration.md).[`useWebWorkers`](WorkerConfiguration.md#usewebworkers)

***

### useXHR?

> `optional` **useXHR?**: `boolean`

`true` to rely `XMLHttpRequest` instead of `fetch` to fetch data.

#### Default Value

```ts
false
```

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`useXHR`](HttpOptions.md#usexhr)

## Methods

### fetch()?

> `optional` **fetch**(`input`, `init?`): `Promise`\<`Response`\>

The function used to fetch the data. It takes precedence over [HttpRangeOptions#useXHR](HttpRangeOptions.md#usexhr)
when set. The returned object must expose the `status`, `statusText` and `headers` properties,
and the `arrayBuffer()` method of the `Response` class. It must also expose the `body` property when
`Range` headers are used.

#### Parameters

##### input

`string`

##### init?

`RequestInit`

#### Returns

`Promise`\<`Response`\>

#### Default Value

`fetch`

#### Inherited from

[`HttpOptions`](HttpOptions.md).[`fetch`](HttpOptions.md#fetch)

***

### onprogress()?

> `optional` **onprogress**(`progress`, `total`, `entry`): `void` \| `Promise`\<`void`\>

The function called each time an entry is read/written.

#### Parameters

##### progress

`number`

The entry index.

##### total

`number`

The total number of entries.

##### entry

[`EntryMetaData`](EntryMetaData.md)

The entry being read/written.

#### Returns

`void` \| `Promise`\<`void`\>

An empty promise or `undefined`.

#### Inherited from

[`ZipDirectoryEntryImportOptions`](ZipDirectoryEntryImportOptions.md).[`onprogress`](ZipDirectoryEntryImportOptions.md#onprogress)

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

[`ZipDirectoryEntryImportOptions`](ZipDirectoryEntryImportOptions.md).[`requestPassword`](ZipDirectoryEntryImportOptions.md#requestpassword)
