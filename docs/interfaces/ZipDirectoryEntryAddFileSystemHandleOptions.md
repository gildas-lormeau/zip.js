[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ZipDirectoryEntryAddFileSystemHandleOptions

# Interface: ZipDirectoryEntryAddFileSystemHandleOptions

Represents the options passed to [ZipDirectoryEntry#addFileSystemHandle](../classes/ZipDirectoryEntry.md#addfilesystemhandle) and
[ZipDirectoryEntry#addFileSystemEntry](../classes/ZipDirectoryEntry.md#addfilesystementry).

## Extends

- [`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md)

## Properties

### bufferedWrite?

> `optional` **bufferedWrite?**: `boolean`

`true` to write entry data in a buffer before appending it to the zip file.

`bufferedWrite` is automatically set to `true` when compressing more than one entry in parallel.

#### Default Value

```ts
false
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`bufferedWrite`](ZipWriterAddDataOptions.md#bufferedwrite)

***

### centralExtraField?

> `optional` **centralExtraField?**: `Map`\<`number`, `Uint8Array`\<`ArrayBufferLike`\>\>

The extra field of the entry written only in the central directory record.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`centralExtraField`](ZipWriterAddDataOptions.md#centralextrafield)

***

### comment?

> `optional` **comment?**: `string`

The comment of the entry.

#### Remarks

It is a string, unlike the global comment passed to [ZipWriter#close](../classes/ZipWriter.md#close), because the encoding of
the comment of an entry is recorded in the header by the general purpose bit 11 (see Appendix D -
Language Encoding (EFS)), set by [ZipWriterConstructorOptions#useUnicodeFileNames](ZipWriterConstructorOptions.md#useunicodefilenames). Passing raw
bytes here throws [ERR\_INVALID\_ENTRY\_COMMENT\_TYPE](../variables/ERR_INVALID_ENTRY_COMMENT_TYPE.md) instead of writing their textual
representation.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`comment`](ZipWriterAddDataOptions.md#comment)

***

### compressionMethod?

> `optional` **compressionMethod?**: `number`

The compression method (e.g. 8 for DEFLATE, 0 for STORE).

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`compressionMethod`](ZipWriterAddDataOptions.md#compressionmethod)

***

### crc32?

> `optional` **crc32?**: `number`

The CRC-32 checksum of the content. This option is ignored if the [ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough) option is unset
or `false`, and it is the caller's to supply otherwise, since the checksum cannot be computed from data which is not decompressed.

When the entry is AES-encrypted, this option is only stored when the encryption stage is passed through too, i.e. when
[ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough) is set to `true` and the data is copied verbatim from an archive which already
published the checksum (see [ZipWriterConstructorOptions#encrypted](ZipWriterConstructorOptions.md#encrypted)). The entry is then marked as AE-1. When the option is
set to `"compressed"` the writer performs the encryption itself, so storing the checksum of the content would disclose what that
encryption hides: the option is ignored, the entry is marked as AE-2 and the checksum fields are set to 0. See the remarks of
[ZipWriterConstructorOptions#password](ZipWriterConstructorOptions.md#password).

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`crc32`](ZipWriterAddDataOptions.md#crc32)

***

### createTempStream?

> `optional` **createTempStream?**: () => [`TempStream`](TempStream.md) \| `Promise`\<[`TempStream`](TempStream.md)\>

An async factory function that returns a `TransformStream`-like object (`{ writable, readable }`) used as a temporary buffer when entries are written in parallel.

When provided, this replaces the default in-memory `TransformStream` buffer, allowing data to be stored externally (e.g. filesystem, OPFS, network).
The `writable` side receives compressed entry data. The `readable` side is consumed when the entry is replayed into the final zip stream.
The optional `dispose` method is called once the entry has been processed (on success, error, or abort) so a resource-backed buffer can release its resource.

See [createOPFSTempStream](../functions/createOPFSTempStream.md) for a ready-made OPFS-backed implementation, [createSyncAccessHandleTempStream](../functions/createSyncAccessHandleTempStream.md) for a faster worker-only variant, and [createBlobTempStream](../functions/createBlobTempStream.md) for a `Blob`-backed one.

#### Returns

[`TempStream`](TempStream.md) \| `Promise`\<[`TempStream`](TempStream.md)\>

#### Remarks

The `readable` side is consumed only once the `writable` side has been closed, since the local
header written before it holds the size and the CRC-32 of the entry. The object must therefore be able to
hold a whole entry, either by buffering it like the default
`new TransformStream(undefined, undefined, { highWaterMark: Infinity })` does, or by draining it like the
three implementations above do. A factory returning `new TransformStream()` deadlocks instead, its default
queuing strategy holding a single chunk.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`createTempStream`](ZipWriterAddDataOptions.md#createtempstream)

***

### creationDate?

> `optional` **creationDate?**: `Date`

The creation date.

This option is ignored if the [ZipWriterConstructorOptions#extendedTimestamp](ZipWriterConstructorOptions.md#extendedtimestamp) option is set to `false`.

Unlike [ZipWriterConstructorOptions#lastModDate](ZipWriterConstructorOptions.md#lastmoddate), it has no default: the date is written only when the
option is set, so that the entries do not carry a meaningless creation time.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`creationDate`](ZipWriterAddDataOptions.md#creationdate)

***

### dataDescriptor?

> `optional` **dataDescriptor?**: `boolean`

`true` to add a data descriptor.

When set to `false`, the [ZipWriterConstructorOptions#bufferedWrite](ZipWriterConstructorOptions.md#bufferedwrite) option will automatically be
set to `true`. It will be automatically set to `false` when it is `undefined` and the
[ZipWriterConstructorOptions#bufferedWrite](ZipWriterConstructorOptions.md#bufferedwrite) option is set to `true`, or when the entry is a folder
or an empty entry stored without compression or encryption, since the header can then carry the sizes and
the CRC-32 directly. The same applies to an entry written with [ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough)
from a reader of known size when [ZipWriterAddDataOptions#crc32](ZipWriterAddDataOptions.md#crc32) is provided, or when the entry is
AES-encrypted and therefore stores no CRC-32, unless it is encrypted with ZipCrypto, whose password
verification byte depends on this flag. It will be automatically set to `true` when the
[ZipWriterConstructorOptions#zipCrypto](ZipWriterConstructorOptions.md#zipcrypto) option is set to `true`, except for such a folder or empty
entry, which holds no encrypted data and therefore needs no descriptor either. Otherwise, the default
value is `true`.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`dataDescriptor`](ZipWriterAddDataOptions.md#datadescriptor)

***

### dataDescriptorSignature?

> `optional` **dataDescriptorSignature?**: `boolean`

`true` to add the signature of the data descriptor.

#### Default Value

```ts
true
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`dataDescriptorSignature`](ZipWriterAddDataOptions.md#datadescriptorsignature)

***

### directory?

> `optional` **directory?**: `boolean`

`true` if the entry is a directory.

#### Default Value

```ts
false
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`directory`](ZipWriterAddDataOptions.md#directory)

***

### encrypted?

> `optional` **encrypted?**: `boolean`

`true` to write encrypted data when `passThrough` is set to `true`.

#### Remarks

It declares that the data is already encrypted, so it does not apply when `passThrough` is set to
`"compressed"`, which encrypts the data itself.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`encrypted`](ZipWriterAddDataOptions.md#encrypted)

***

### encryptionStrength?

> `optional` **encryptionStrength?**: `2` \| `1` \| `3`

The encryption strength (AES):
- 1: 128-bit encryption key
- 2: 192-bit encryption key
- 3: 256-bit encryption key

#### Default Value

```ts
3
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`encryptionStrength`](ZipWriterAddDataOptions.md#encryptionstrength)

***

### entry?

> `optional` **entry?**: [`Entry`](../type-aliases/Entry.md)

The entry the data comes from, e.g. one returned by [ZipReader#getEntries](../classes/ZipReader.md#getentries), used as a source of default values for the
options describing it.

#### Remarks

Copying an entry from one zip file into another needs about ten options forwarded, and forwarding a subset of them corrupts the
copy silently rather than throwing: the writer cannot tell that [EntryMetaData#compressionMethod](EntryMetaData.md#compressionmethod) describes data it is
about to store verbatim. This option hands it the entry instead, and the options describing that entry are read from it.

[EntryMetaData#externalFileAttributes](EntryMetaData.md#externalfileattributes), [EntryMetaData#versionMadeBy](EntryMetaData.md#versionmadeby), [EntryMetaData#comment](EntryMetaData.md#comment),
[EntryMetaData#lastModDate](EntryMetaData.md#lastmoddate), [EntryMetaData#creationDate](EntryMetaData.md#creationdate), [EntryMetaData#lastAccessDate](EntryMetaData.md#lastaccessdate),
[EntryMetaData#internalFileAttributes](EntryMetaData.md#internalfileattributes), [DirectoryEntry#directory](DirectoryEntry.md#directory), [EntryMetaData#uid](EntryMetaData.md#uid),
[EntryMetaData#gid](EntryMetaData.md#gid) and the extra fields of the entry which zip.js does not interpret itself are always read from it.

[ZipWriterAddDataOptions#uncompressedSize](ZipWriterAddDataOptions.md#uncompressedsize), [ZipWriterAddDataOptions#crc32](ZipWriterAddDataOptions.md#crc32),
[EntryMetaData#compressionMethod](EntryMetaData.md#compressionmethod), [ZipWriterConstructorOptions#dataDescriptor](ZipWriterConstructorOptions.md#datadescriptor) and
[ZipWriterConstructorOptions#rawLastModDate](ZipWriterConstructorOptions.md#rawlastmoddate) are read from it as well when the
[ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough) option is set, since the data is then stored as it is read.
[ZipWriterConstructorOptions#encrypted](ZipWriterConstructorOptions.md#encrypted), [ZipWriterConstructorOptions#zipCrypto](ZipWriterConstructorOptions.md#zipcrypto) and
[ZipWriterConstructorOptions#encryptionStrength](ZipWriterConstructorOptions.md#encryptionstrength) are only read from it when that option is set to `true`, i.e. when the
encryption stage is passed through too: with `"compressed"` the writer performs the encryption itself and the scheme is the
caller's to choose, so carrying the scheme of the source over would rekey an entry into the very scheme it was read from.

Every value read from the entry is a default against the options of the same [ZipWriter#add](../classes/ZipWriter.md#add) call: an option written
next to it wins, unless it is `undefined`, which is the same as not writing it. Against the options the [ZipWriter](../classes/ZipWriter.md)
was constructed with the precedence is the other way round, since
the values read from the entry are merged into the options of the call, so a date pinned on the writer does not normalize a
copied entry. Note that [ZipDirectoryEntry#exportZip](../classes/ZipDirectoryEntry.md#exportzip) resolves the same conflict the opposite way, an export option
overriding the metadata of an imported entry. The filename is not one of these values, it stays the
first argument of [ZipWriter#add](../classes/ZipWriter.md#add), so an entry can be copied under another name.

[ZipWriterConstructorOptions#encrypted](ZipWriterConstructorOptions.md#encrypted) is one of the values read from the entry, so copying an encrypted entry with
`passThrough` set to `true` takes the branch documented on that option: the ciphertext is written as-is and keeps the
password it was encrypted with, while a [ZipWriterConstructorOptions#password](ZipWriterConstructorOptions.md#password) in scope encrypts the other entries
only. Re-keying an entry is what `passThrough` set to `"compressed"` is for, since the encryption stage runs there.

A value which is not an object throws an [ERR\_INVALID\_ENTRY](../variables/ERR_INVALID_ENTRY.md) error, and changing the
[ZipWriterConstructorOptions#lastModDate](ZipWriterConstructorOptions.md#lastmoddate) or the [ZipWriterConstructorOptions#rawLastModDate](ZipWriterConstructorOptions.md#rawlastmoddate) of an
entry encrypted with ZipCrypto throws an [ERR\_ZIP\_CRYPTO\_LAST\_MOD\_DATE](../variables/ERR_ZIP_CRYPTO_LAST_MOD_DATE.md) error when the encryption stage is
passed through as well, i.e. when [ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough) is `true` rather than
`"compressed"`. Under `"compressed"` the entry is encrypted again, or not encrypted at all, so the date is free to
change. See the remarks of that option. For the same reason, the [ZipWriterConstructorOptions#dataDescriptor](ZipWriterConstructorOptions.md#datadescriptor)
option is ignored when an entry encrypted with ZipCrypto is copied with `passThrough` set to `true`: the copy uses a
data descriptor only if the source does.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`entry`](ZipWriterAddDataOptions.md#entry)

***

### executable?

> `optional` **executable?**: `boolean`

`true` if the entry is an executable file.

#### Default Value

```ts
false
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`executable`](ZipWriterAddDataOptions.md#executable)

***

### extendedTimestamp?

> `optional` **extendedTimestamp?**: `boolean`

`true` to store extended timestamp extra fields.

When set to `false`, the maximum last modification date cannot exceed December 31, 2107 and the maximum accuracy is 2 seconds, dates being truncated to the whole second and odd seconds rounded up to the next even second.

#### Remarks

Some zip-based formats forbid any extra field on a specific entry, which the default value of this
option would write. OpenDocument requires its `mimetype` entry to come first, to be stored without compression
and to carry no extra field, so a conformant ODF package needs both this option set to `false` and
[ZipWriterConstructorOptions#level](ZipWriterConstructorOptions.md#level) set to `0` on that entry. EPUB asks for the same pair: OCF states
that the `mimetype` file must not be compressed or encrypted and that there must not be an extra field in its
ZIP header, which is what pins the byte offset of `application/epub+zip` so a reader can sniff the format
without parsing the archive, and epubcheck reports an extra field there as an error.

#### Default Value

```ts
true
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`extendedTimestamp`](ZipWriterAddDataOptions.md#extendedtimestamp)

***

### externalFileAttributes?

> `optional` **externalFileAttributes?**: `number`

The external file attribute.

When set explicitly, the value is written verbatim (including `0`), unless `unixMode`, `setuid`, `setgid`
or `sticky` is also set, in which case these options override the upper 16 bits while the lower 16 bits
are preserved. [ZipWriterConstructorOptions#msdosAttributesRaw](ZipWriterConstructorOptions.md#msdosattributesraw) and
[ZipWriterConstructorOptions#msdosAttributes](ZipWriterConstructorOptions.md#msdosattributes) replace the low byte of the value, except the directory
attribute (`0x10`), which is kept when it is set on a folder entry. When omitted, the value is derived from
the other options (e.g. the MS-DOS directory attribute for folder entries, Unix default permissions when
`msDosCompatible` is `false`).

The attributes of a directory throw an [ERR\_INVALID\_DIRECTORY\_ATTRIBUTES](../variables/ERR_INVALID_DIRECTORY_ATTRIBUTES.md) error on an entry which has data
and is not a directory, whichever option sets them.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`externalFileAttributes`](ZipWriterAddDataOptions.md#externalfileattributes)

***

### extraField?

> `optional` **extraField?**: `Map`\<`number`, `Uint8Array`\<`ArrayBufferLike`\>\>

The extra field of the entry, written in the local file header and the central directory.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`extraField`](ZipWriterAddDataOptions.md#extrafield)

***

### filter?

> `optional` **filter?**: (`handle`, `path`) => `boolean` \| `Promise`\<`boolean`\>

The function called for each file and directory found to decide whether it is added.

It receives the handle and its path, i.e. the name of the handle passed to the method followed by the
names of the directories walked down to it, and the file or directory is added when it returns (or
resolves to) `true`. The handle passed to the method is visited first, with its name as the path. When
that name is empty, the paths start with the names of the files and directories it holds.

#### Parameters

##### handle

`FileSystemHandle`

The handle of the file or directory.

##### path

`string`

The path of the handle, relative to the parent of the handle passed to the method.

#### Returns

`boolean` \| `Promise`\<`boolean`\>

`true` to add the file or directory.

#### Remarks

Leaving out a directory leaves out its whole content, which is not visited. The entries added carry the
other options, and never this one.

[ZipDirectoryEntry#addFileSystemEntry](../classes/ZipDirectoryEntry.md#addfilesystementry) passes a handle built from each `FileSystemEntry`
instance, which exposes `kind` and `name` and the `getFile()` or `values()` method of its kind.

A value which is neither a function nor unset throws an [ERR\_INVALID\_FUNCTION\_OPTION](../variables/ERR_INVALID_FUNCTION_OPTION.md) error.

***

### gid?

> `optional` **gid?**: `number`

The Unix group id to write in the Unix extra field or as part of the external attributes.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`gid`](ZipWriterAddDataOptions.md#gid)

***

### internalFileAttributes?

> `optional` **internalFileAttributes?**: `number`

The internal file attribute.

#### Default Value

```ts
0
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`internalFileAttributes`](ZipWriterAddDataOptions.md#internalfileattributes)

***

### keepOrder?

> `optional` **keepOrder?**: `boolean`

`true` to keep the order of the entry physically in the zip file.

#### Remarks

The entries are then written one after another, but concurrent calls to [ZipWriter#add](../classes/ZipWriter.md#add) still compress
concurrently: one entry is written directly into the zip file while the others are buffered until it is their
turn, i.e. [ZipWriterConstructorOptions#bufferedWrite](ZipWriterConstructorOptions.md#bufferedwrite) is set automatically for them.

#### Default Value

```ts
true
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`keepOrder`](ZipWriterAddDataOptions.md#keeporder)

***

### lastAccessDate?

> `optional` **lastAccessDate?**: `Date`

The last access date.

This option is ignored if the [ZipWriterConstructorOptions#extendedTimestamp](ZipWriterConstructorOptions.md#extendedtimestamp) option is set to `false`.

Unlike [ZipWriterConstructorOptions#lastModDate](ZipWriterConstructorOptions.md#lastmoddate), it has no default: the date is written only when the
option is set, so that the entries do not carry a meaningless access time.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`lastAccessDate`](ZipWriterAddDataOptions.md#lastaccessdate)

***

### lastModDate?

> `optional` **lastModDate?**: `Date`

The last modification date.

#### Remarks

This option and the two below must be `Date` instances: a timestamp expressed in milliseconds, e.g.
[File#lastModified](https://developer.mozilla.org/en-US/docs/Web/API/File/lastModified), and an invalid `Date` are both rejected with [ERR\_INVALID\_DATE](../variables/ERR_INVALID_DATE.md). An
invalid `Date` used to be written as an entry carrying no timestamp at all.

#### Default Value

```ts
The current date.
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`lastModDate`](ZipWriterAddDataOptions.md#lastmoddate)

***

### level?

> `optional` **level?**: `number`

The level of compression.

The minimum value is 0 and means that no compression is applied. The maximum value is 9.

The native API `CompressionStream` does not support compression levels. Any value other than 6,
its de facto level, disables `useCompressionStream` and compresses the data with the embedded
implementation instead. Note that the compressed data produced at a given level can still vary
between platforms. Set `useCompressionStream` to `false` to get deterministic output across
platforms.

When no deflate implementation is available at all, i.e. the environment provides no usable
`CompressionStream` and the embedded implementation cannot be loaded, the entry is stored
instead of being compressed rather than failing. The fallback is reported twice: the
[EntryMetaData#compressionMethod](EntryMetaData.md#compressionmethod) of the entry returned by [ZipWriter#add](../classes/ZipWriter.md#add) is `0`,
and [WARNING\_COMPRESSION\_UNAVAILABLE](../variables/WARNING_COMPRESSION_UNAVAILABLE.md) is deposited on [ZipWriter#warnings](../classes/ZipWriter.md#warnings).

When the [ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough) option passes the compression stage through,
nothing is compressed and this option declares the level bits of the general purpose bit flag instead,
see the remarks of that option.

#### Default Value

```ts
6
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`level`](ZipWriterAddDataOptions.md#level)

***

### localExtraField?

> `optional` **localExtraField?**: `Map`\<`number`, `Uint8Array`\<`ArrayBufferLike`\>\>

The extra field of the entry written only in the local file header.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`localExtraField`](ZipWriterAddDataOptions.md#localextrafield)

***

### msdosAttributes?

> `optional` **msdosAttributes?**: `object`

When provided, MS-DOS attribute flags (boolean object) to write into external file attributes low byte.

#### archive?

> `optional` **archive?**: `boolean`

#### directory?

> `optional` **directory?**: `boolean`

#### hidden?

> `optional` **hidden?**: `boolean`

#### readOnly?

> `optional` **readOnly?**: `boolean`

#### system?

> `optional` **system?**: `boolean`

#### Remarks

See [ZipWriterConstructorOptions#msdosAttributesRaw](ZipWriterConstructorOptions.md#msdosattributesraw) for the platform this option selects and for
the Unix metadata it leaves out of the entry.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`msdosAttributes`](ZipWriterAddDataOptions.md#msdosattributes)

***

### msdosAttributesRaw?

> `optional` **msdosAttributesRaw?**: `number`

When provided, the low 8-bit MS-DOS attributes to write into external file attributes.
Must be an integer between 0 and 255.

#### Remarks

Setting this option or [ZipWriterConstructorOptions#msdosAttributes](ZipWriterConstructorOptions.md#msdosattributes) selects the MS-DOS platform for
the entry exactly as [ZipWriterConstructorOptions#msDosCompatible](ZipWriterConstructorOptions.md#msdoscompatible) does, and overrides that option
when it is explicitly set to `false`. [EntryMetaData#versionMadeBy](EntryMetaData.md#versionmadeby) then loses its Unix upper byte
and no Unix mode is written, so the `0o100644` of a file entry and the `0o040755` of a folder entry are
lost. What counts is that the option is provided, not its value: `0` and `{}` trigger it too.

Setting any Unix metadata option, i.e. [ZipWriterConstructorOptions#uid](ZipWriterConstructorOptions.md#uid),
[ZipWriterConstructorOptions#gid](ZipWriterConstructorOptions.md#gid), [ZipWriterConstructorOptions#unixMode](ZipWriterConstructorOptions.md#unixmode),
[ZipWriterConstructorOptions#unixExtraFieldType](ZipWriterConstructorOptions.md#unixextrafieldtype) or [ZipWriterAddDataOptions#executable](ZipWriterAddDataOptions.md#executable),
takes precedence and keeps the Unix attributes, with the MS-DOS attributes written into the low byte.
The upper 24 bits of [ZipWriterConstructorOptions#externalFileAttributes](ZipWriterConstructorOptions.md#externalfileattributes) are preserved as well, although
the entry still declares the MS-DOS platform. Its low byte is replaced by the MS-DOS attributes, except the
directory attribute (`0x10`), which is kept when it is set on a folder entry.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`msdosAttributesRaw`](ZipWriterAddDataOptions.md#msdosattributesraw)

***

### msDosCompatible?

> `optional` **msDosCompatible?**: `boolean`

`true` to write [EntryMetaData#externalFileAttributes](EntryMetaData.md#externalfileattributes) in MS-DOS format for folder entries.

It also selects the MS-DOS platform for [ZipWriterConstructorOptions#versionMadeBy](ZipWriterConstructorOptions.md#versionmadeby) and leaves the Unix
attributes out of the entries. Setting any Unix metadata option, e.g.
[ZipWriterConstructorOptions#unixMode](ZipWriterConstructorOptions.md#unixmode) or [ZipWriterAddDataOptions#executable](ZipWriterAddDataOptions.md#executable), turns it back off, and setting
[ZipWriterConstructorOptions#msdosAttributesRaw](ZipWriterConstructorOptions.md#msdosattributesraw) or [ZipWriterConstructorOptions#msdosAttributes](ZipWriterConstructorOptions.md#msdosattributes)
turns it on, overriding an explicit `false`.

MS-DOS era extractors, e.g. PKUNZIP 2.04g, only honor the directory attribute of entries declaring the
MS-DOS platform. Without this option, they extract folder entries as zero-length files, which can then
prevent extracting the files stored below the folders.

Conversely, Info-ZIP `unzip` builds without Unicode support, e.g. the one shipped with macOS, translate the
filenames of entries declaring the MS-DOS platform from CP437 whatever the language encoding flag says.
They fail to extract entries with non-ASCII filenames written with this option, whereas the default Unix
platform leaves the filenames untouched.

#### Default Value

```ts
false
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`msDosCompatible`](ZipWriterAddDataOptions.md#msdoscompatible)

***

### ntfsTimestamp?

> `optional` **ntfsTimestamp?**: `boolean`

`true` to always store the NTFS extra field, `false` to never store it.

By default, the NTFS extra field is stored only when it preserves information the extended timestamp extra field cannot
represent: a last modification date outside its supported range, explicit [ZipWriterConstructorOptions#lastAccessDate](ZipWriterConstructorOptions.md#lastaccessdate)
or [ZipWriterConstructorOptions#creationDate](ZipWriterConstructorOptions.md#creationdate) values, or the milliseconds of the last modification date of a copied
entry (see [ZipWriterAddDataOptions#entry](ZipWriterAddDataOptions.md#entry)). The milliseconds of any other last modification date are not stored.

The field always holds three dates: the last access and creation dates are stored as unset when they are not passed.

This option is ignored if the [ZipWriterConstructorOptions#extendedTimestamp](ZipWriterConstructorOptions.md#extendedtimestamp) option is set to `false`.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`ntfsTimestamp`](ZipWriterAddDataOptions.md#ntfstimestamp)

***

### offset?

> `optional` **offset?**: `number`

The offset of the first entry in the zip file.

#### Remarks

When the option is undefined, the offset is the number of bytes already written into the
destination, read from its `size` property, see [WritableWriter#size](WritableWriter.md#size). A `size` property
set on a `WritableStream` instance passed directly to the [ZipWriter](../classes/ZipWriter.md) constructor is
also read, for backward compatibility. When the option is set, the bytes between the size of
the destination and the offset are assumed to exist in the final zip file without being
written, e.g. when writing one part of a zip file assembled by the caller.

The option is only read when the [ZipWriter](../classes/ZipWriter.md) is created, e.g. by
[ZipDirectoryEntry#exportZip](../classes/ZipDirectoryEntry.md#exportzip); a value passed to [ZipWriter#add](../classes/ZipWriter.md#add) is ignored.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`offset`](ZipWriterAddDataOptions.md#offset)

***

### passThrough?

> `optional` **passThrough?**: `boolean` \| `"compressed"`

`true` to write the data as-is without compressing it and without crypting it, `"compressed"` to encrypt it
without compressing it.

#### Remarks

The data is never compressed, so the [ZipWriterConstructorOptions#level](ZipWriterConstructorOptions.md#level) option selects no codec, and
neither does the [ZipWriterAddDataOptions#compressionMethod](ZipWriterConstructorOptions.md#compressionmethod) option: both describe how the data is
already compressed and are written as-is in the entry headers, the method in its own field and the level in
the level bits of the general purpose bit flag. The method must be set, otherwise an
[ERR\_UNDEFINED\_COMPRESSION\_METHOD](../variables/ERR_UNDEFINED_COMPRESSION_METHOD.md) error is thrown; the level is optional and leaves those bits unset.
The [ZipWriterAddDataOptions#crc32](ZipWriterAddDataOptions.md#crc32) option must be set as well, otherwise an [ERR\_UNDEFINED\_CRC32](../variables/ERR_UNDEFINED_CRC32.md)
error is thrown, unless the entry is written as AES in AE-2 format, which stores no checksum.

The level is read from the options of the entry only. A level set on the options of the writer applies to
the entries the writer compresses itself and is not inherited here, since it would describe data the writer
never produced. A stored entry carries no level bits either way, they describe compressed data.

Some methods need these bits to decompress the data, e.g. Implode and LZMA. They are copied from the source
entry when the [ZipWriterAddDataOptions#entry](ZipWriterAddDataOptions.md#entry) option is set, unless the level is set as well.

The entries with no content, e.g. the directories, ignore this option entirely. Setting the [ZipWriterConstructorOptions#password](ZipWriterConstructorOptions.md#password) or the
[ZipWriterConstructorOptions#rawPassword](ZipWriterConstructorOptions.md#rawpassword) option throws an
[ERR\_UNSUPPORTED\_ENCRYPTION\_PASS\_THROUGH](../variables/ERR_UNSUPPORTED_ENCRYPTION_PASS_THROUGH.md) error, unless the
[ZipWriterConstructorOptions#encrypted](ZipWriterConstructorOptions.md#encrypted) option is set to `true` to declare that the data is already
encrypted. In that case the password encrypts the other entries only, and the data written as-is keeps the
password it was encrypted with, which is not verified.

The codecs run in a fixed order, the data is compressed and then encrypted, so this option selects how many
of these two stages are skipped rather than which one. `"compressed"` declares that the data is already
compressed but not yet encrypted, so the compression stage is skipped and the encryption stage runs: it
encrypts an entry without recompressing it, which is what the `true` value cannot express and why it rejects
a password. The [ZipWriterAddDataOptions#uncompressedSize](ZipWriterAddDataOptions.md#uncompressedsize) and
[ZipWriterAddDataOptions#compressionMethod](ZipWriterConstructorOptions.md#compressionmethod) options are still the caller's to declare, since neither
can be derived from data which is not decompressed.

The CRC32 of the entry cannot be computed either, so the [ZipWriterAddDataOptions#crc32](ZipWriterAddDataOptions.md#crc32) option is
the caller's to declare as well. It is written as-is for an entry which is not AES-encrypted, i.e. for a
plain or a ZipCrypto entry, both of which store the checksum in clear anyway. It is dropped for an
AES-encrypted entry, which is marked AE-2 with the checksum fields set to 0: the encryption stage runs
here, so this is a new encryption, and a stored plaintext checksum would let an attacker verify guessed
content without knowing the password. Only the `true` value may mark an entry AE-1, and only because the
data is then copied verbatim from an archive which already published that checksum.

A value which is neither a boolean, `"compressed"` nor unset throws an [ERR\_INVALID\_PASS\_THROUGH\_VALUE](../variables/ERR_INVALID_PASS_THROUGH_VALUE.md)
error. The filesystem API copies entries verbatim and only accepts a boolean, see
[ERR\_UNSUPPORTED\_PASS\_THROUGH\_VALUE](../variables/ERR_UNSUPPORTED_PASS_THROUGH_VALUE.md).

When the data was encrypted with ZipCrypto, the verification byte stored in the encrypted data depends on
the last modification date of the source entry if the data descriptor is used. The
[ZipWriterConstructorOptions#dataDescriptor](ZipWriterConstructorOptions.md#datadescriptor) and [ZipWriterConstructorOptions#rawLastModDate](ZipWriterConstructorOptions.md#rawlastmoddate)
values of the source entry must then be forwarded, otherwise reading the copied entry fails with an
[ERR\_INVALID\_PASSWORD](../variables/ERR_INVALID_PASSWORD.md) error. The filesystem API forwards them when exporting entries and throws an
[ERR\_ZIP\_CRYPTO\_LAST\_MOD\_DATE](../variables/ERR_ZIP_CRYPTO_LAST_MOD_DATE.md) error if the date is overridden.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`passThrough`](ZipWriterAddDataOptions.md#passthrough)

***

### password?

> `optional` **password?**: `string`

The password used to encrypt the content of the entry. It is encoded in UTF-8.

#### Remarks

With [ZipWriterConstructorOptions#zipCrypto](ZipWriterConstructorOptions.md#zipcrypto), some tools expect another encoding, e.g. 7-Zip on Windows uses
the ANSI code page of the system. Use an ASCII password, or set [ZipWriterConstructorOptions#rawPassword](ZipWriterConstructorOptions.md#rawpassword) to
the bytes these tools expect.

When a password is set and the [ZipWriterConstructorOptions#zipCrypto](ZipWriterConstructorOptions.md#zipcrypto) option is not set to `true`, the
entry is encrypted in AES AE-2 format: the CRC-32 checksum of the content is stored as `0` so that the zip
file reveals no information about the encrypted content. A stored checksum would allow an attacker to verify
guessed content without knowing the password. The integrity of the data is guaranteed by the authentication
code instead.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`password`](ZipWriterAddDataOptions.md#password)

***

### preventClose?

> `optional` **preventClose?**: `boolean`

`true` to prevent closing of [WritableWriter#writable](WritableWriter.md#writable).

#### Default Value

```ts
false
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`preventClose`](ZipWriterAddDataOptions.md#preventclose)

***

### rawLastModDate?

> `optional` **rawLastModDate?**: `number`

The last modification date, as its raw 32-bit MS-DOS date and time value.

#### Remarks

The value is written verbatim into the local and central directory headers and takes precedence over
[ZipWriterConstructorOptions#lastModDate](ZipWriterConstructorOptions.md#lastmoddate), which still fills the extended timestamp and NTFS extra
fields. The filesystem API sets it when exporting entries with [ZipReaderOptions#passThrough](ZipReaderOptions.md#passthrough) set in
[ZipDirectoryEntryExportOptions#readerOptions](ZipDirectoryEntryExportOptions.md#readeroptions), so that the entries copied as-is keep the exact date
and time of the source zip file.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`rawLastModDate`](ZipWriterAddDataOptions.md#rawlastmoddate)

***

### rawPassword?

> `optional` **rawPassword?**: `Uint8Array`\<`ArrayBufferLike`\>

The password used to encrypt the content of the entry (raw).

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`rawPassword`](ZipWriterAddDataOptions.md#rawpassword)

***

### setgid?

> `optional` **setgid?**: `boolean`

`true` to set the setgid bit when writing the Unix mode.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`setgid`](ZipWriterAddDataOptions.md#setgid)

***

### setuid?

> `optional` **setuid?**: `boolean`

`true` to set the setuid bit when writing the Unix mode.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`setuid`](ZipWriterAddDataOptions.md#setuid)

***

### signal?

> `optional` **signal?**: `AbortSignal`

Cancels traversal and removes the entries added by this call, which rejects with the abort
reason unchanged. The signal is not stored on the entries for later exports.

#### Overrides

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`signal`](ZipWriterAddDataOptions.md#signal)

***

### ~~signature?~~

> `optional` **signature?**: `number`

The signature (CRC32 checksum) of the content. This option is ignored if the [ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough) option
is unset or `false`.

#### Deprecated

Use [ZipWriterAddDataOptions#crc32](ZipWriterAddDataOptions.md#crc32) instead.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`signature`](ZipWriterAddDataOptions.md#signature)

***

### sticky?

> `optional` **sticky?**: `boolean`

`true` to set the sticky bit when writing the Unix mode.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`sticky`](ZipWriterAddDataOptions.md#sticky)

***

### supportZip64SplitFile?

> `optional` **supportZip64SplitFile?**: `boolean`

`false` to never write disk numbers in zip64 data.

#### Default Value

```ts
true
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`supportZip64SplitFile`](ZipWriterAddDataOptions.md#supportzip64splitfile)

***

### uid?

> `optional` **uid?**: `number`

The Unix owner id to write in the Unix extra field or as part of the external attributes.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`uid`](ZipWriterAddDataOptions.md#uid)

***

### uncompressedSize?

> `optional` **uncompressedSize?**: `number`

The uncompressed size of the entry. It is required when the [ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough) option is set to
`true` or to `"compressed"`, since the size cannot be derived from data which is not decompressed.

#### Remarks

Without `passThrough`, it is read only when the reader has no `size`, e.g. a `ReadableStream`, and it then stands for the
size the reader is expected to have: the entry is laid out like one read from a reader of that size, so it is not written in
Zip64 format below 4 GB and, with [ZipWriterConstructorOptions#bufferedWrite](ZipWriterConstructorOptions.md#bufferedwrite), it needs no data descriptor. The sizes
written in the entry are the ones measured while writing it, so a wrong value is harmless unless the data crosses 4 GB, which
throws [ERR\_UNSUPPORTED\_FORMAT](../variables/ERR_UNSUPPORTED_FORMAT.md). A value which is not a non-negative integer throws
[ERR\_INVALID\_UNCOMPRESSED\_SIZE\_OPTION](../variables/ERR_INVALID_UNCOMPRESSED_SIZE_OPTION.md).

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`uncompressedSize`](ZipWriterAddDataOptions.md#uncompressedsize)

***

### unixExtraFieldType?

> `optional` **unixExtraFieldType?**: `"infozip"` \| `"unix"`

Which Unix extra field format to write when creating entries that include Unix metadata.
- "infozip": Info-ZIP New Unix extra field (0x7875), storing variable-length uid/gid up to 32 bits.
- "unix": Info-ZIP Unix extra field type 2 (0x7855), storing fixed 2-byte uid/gid (0..65535); a
  larger uid or gid is rejected. The ids are written in the local file header only, the central
  directory copy is empty as Info-ZIP specifies, so a reader working from the central directory,
  [ZipReader](../classes/ZipReader.md) included, reports them once the entry data has been read. The Unix mode is not
  part of this field; it is written to the external file attributes.

When [ZipFS](../classes/ZipFS.md) exports imported entries, their uid/gid are re-emitted as "infozip" regardless
of the field type found in the imported zip file, unless this option is set explicitly.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`unixExtraFieldType`](ZipWriterAddDataOptions.md#unixextrafieldtype)

***

### unixMode?

> `optional` **unixMode?**: `number`

The Unix mode (st_mode bits) to use when writing external attributes.

The value includes the Unix file type, so it is also how a symbolic link is written: pass
`0o120777` and use the path of the link target as the content of the entry. Extractors that
support symbolic links, e.g. Info-ZIP `unzip`, then restore the entry as a link.

A folder entry is always written with `S_IFDIR` (`0o040000`), replacing any file type carried by the
value, so the same mode can be set once on the writer and reused for every entry. Any other entry keeps
the file type it is given, and is written with `S_IFREG` (`0o100000`) when the value carries none. Set
[ZipWriterConstructorOptions#externalFileAttributes](ZipWriterConstructorOptions.md#externalfileattributes) instead to write a mode with no
file type.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`unixMode`](ZipWriterAddDataOptions.md#unixmode)

***

### usdz?

> `optional` **usdz?**: `boolean`

`true`to produce zip files compatible with the USDZ specification: the data of the entries is aligned on 64-byte
boundaries and stored uncompressed unless the [ZipWriterConstructorOptions#level](ZipWriterConstructorOptions.md#level) or
[ZipWriterAddDataOptions#compressionMethod](ZipWriterConstructorOptions.md#compressionmethod) options are set explicitly. Setting the
[ZipWriterConstructorOptions#password](ZipWriterConstructorOptions.md#password) option throws an [ERR\_UNSUPPORTED\_ENCRYPTION\_USDZ](../variables/ERR_UNSUPPORTED_ENCRYPTION_USDZ.md) error.
Writing into a split zip file throws an [ERR\_UNSUPPORTED\_SPLIT\_USDZ](../variables/ERR_UNSUPPORTED_SPLIT_USDZ.md) error, since the 64-byte alignment
of an entry is invalidated when the disk it is written into rolls over.

These constraints apply to the entries written with [ZipWriter#add](../classes/ZipWriter.md#add) only. The entries copied with
[ZipWriter#appendZip](../classes/ZipWriter.md#appendzip) keep the layout of the source zip file and are not checked, so appending a
zip file that does not comply with the USDZ specification, or appending it when the size of the output
is not a multiple of 64 bytes, silently produces a non-compliant file.

The option is only read when the [ZipWriter](../classes/ZipWriter.md) is created; a value passed to
[ZipWriter#add](../classes/ZipWriter.md#add) is ignored.

#### Default Value

```ts
false
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`usdz`](ZipWriterAddDataOptions.md#usdz)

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

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`useCompressionStream`](ZipWriterAddDataOptions.md#usecompressionstream)

***

### useUnicodeFileNames?

> `optional` **useUnicodeFileNames?**: `boolean`

`true` to mark the file names as UTF-8 setting the general purpose bit 11 in the header (see Appendix D -
Language Encoding (EFS)), `false` to mark the names as compliant with the original IBM Code Page 437.

By default the flag is derived from the content: it is set when the encoded name or the encoded comment
of the entry holds a byte outside printable ASCII, and cleared otherwise. Printable ASCII is spelled
identically in UTF-8 and in Code Page 437, so the flag carries no information there, and every other
writer decides it the same way. A control character is not printable ASCII: Code Page 437 maps the bytes
0x01 to 0x1f and the byte 0x7f to the IBM graphic characters rather than to the control characters
themselves, so a name or a comment holding one of them keeps the flag and stays readable. The comment is
part of the test because the flag announces its encoding too, so deriving from the name alone would
mislabel an ASCII name carrying a comment written in another language.

Note that setting this option only sets the flag, it does not ensure that the file names are in the
correct encoding: when it is set to `false`, the names are still encoded in UTF-8 unless the
[ZipWriterConstructorOptions#encodeText](ZipWriterConstructorOptions.md#encodetext) option is also set to encode them in the intended code page.
Setting it to `false` alone therefore produces an archive whose file names are mislabeled, holding UTF-8
bytes announced as Code Page 437: the names holding characters outside of ASCII are decoded incorrectly
by the readers trusting the flag, e.g. Python `zipfile` and Info-ZIP `unzip`. [ZipReader](../classes/ZipReader.md) decodes
them correctly because it detects valid UTF-8 names when the flag is clear, unless
[GetEntriesOptions#filenameEncoding](GetEntriesOptions.md#filenameencoding) forces another encoding.

#### Default Value

`true` when the encoded name or comment holds a byte outside ASCII, `false` otherwise

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`useUnicodeFileNames`](ZipWriterAddDataOptions.md#useunicodefilenames)

***

### useWebWorkers?

> `optional` **useWebWorkers?**: `boolean`

`true` to use web workers to compress/decompress data in non-blocking background processes.

#### Default Value

```ts
true
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`useWebWorkers`](ZipWriterAddDataOptions.md#usewebworkers)

***

### version?

> `optional` **version?**: `number`

The "Version" field, i.e. the minimum version needed to extract the entry.

#### Default Value

the minimum version required by the features of the entry: 10 for entries stored without
compression or encryption, 20 for deflated, folder or ZipCrypto-encrypted entries, raised to 45 for Zip64
entries and 51 for AES-encrypted entries. When an entry is copied with the
[ZipWriterConstructorOptions#passThrough](ZipWriterConstructorOptions.md#passthrough) option, the default value is the version of the source entry,
unless its encryption is removed or replaced.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`version`](ZipWriterAddDataOptions.md#version)

***

### versionMadeBy?

> `optional` **versionMadeBy?**: `number`

The "Version made by" field, whose upper byte is the platform and lower byte the version of the
specification.

The platform is not taken from the value passed here. It is forced to Unix (`3`) when the entry carries Unix
metadata, i.e. when [ZipWriterConstructorOptions#uid](ZipWriterConstructorOptions.md#uid), [ZipWriterConstructorOptions#gid](ZipWriterConstructorOptions.md#gid),
[ZipWriterConstructorOptions#unixMode](ZipWriterConstructorOptions.md#unixmode) or [ZipWriterConstructorOptions#unixExtraFieldType](ZipWriterConstructorOptions.md#unixextrafieldtype) is set,
since Unix mode bits stored under another platform are ignored by the extractors. It is forced to MS-DOS (`0`)
when [ZipWriterConstructorOptions#msdosAttributes](ZipWriterConstructorOptions.md#msdosattributes) or
[ZipWriterConstructorOptions#msdosAttributesRaw](ZipWriterConstructorOptions.md#msdosattributesraw) is set. Only the lower byte of the value survives in
both cases.

#### Default Value

768, i.e. `3 << 8`, or 20 when [ZipWriterConstructorOptions#msDosCompatible](ZipWriterConstructorOptions.md#msdoscompatible) is set to `true`

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`versionMadeBy`](ZipWriterAddDataOptions.md#versionmadeby)

***

### zip64?

> `optional` **zip64?**: `boolean`

`true` to use Zip64 to store the entry.

`zip64` is automatically set to `true` when necessary (e.g. compressed data larger than 4GB or with unknown size).
An entry of unknown size is stored with Zip64 in its local header, because the size of the data descriptor must be
chosen before writing the data. Its central directory record drops Zip64 when the actual sizes fit in 32 bits.

#### Default Value

```ts
false
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`zip64`](ZipWriterAddDataOptions.md#zip64)

***

### zipCrypto?

> `optional` **zipCrypto?**: `boolean`

`true` to use the ZipCrypto algorithm to encrypt the content of the entry. Setting it to `true` will also
set the [ZipWriterConstructorOptions#dataDescriptor](ZipWriterConstructorOptions.md#datadescriptor) to `true`.

It is not recommended to set `zipCrypto` to `true` because the ZipCrypto encryption can be easily broken.

#### Default Value

```ts
false
```

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`zipCrypto`](ZipWriterAddDataOptions.md#zipcrypto)

## Methods

### encodeText()?

> `optional` **encodeText**(`text`, `type`): `Uint8Array`\<`ArrayBufferLike`\> \| `undefined`

The function called for encoding the filename and the comment of the entry.

zip.js encodes them in UTF-8 when the option is not set, so it must be set to write them in another
code page, together with [ZipWriterConstructorOptions#useUnicodeFileNames](ZipWriterConstructorOptions.md#useunicodefilenames) set to `false` to
announce them as Code Page 437 instead of UTF-8.

#### Parameters

##### text

`string`

The text to encode.

##### type

`"filename"` \| `"comment"`

The type of the encoded text, `"filename"` or `"comment"`.

#### Returns

`Uint8Array`\<`ArrayBufferLike`\> \| `undefined`

The encoded text or `undefined` if the text should be encoded by zip.js.

#### Inherited from

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`encodeText`](ZipWriterAddDataOptions.md#encodetext)

***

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

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`onend`](ZipWriterAddDataOptions.md#onend)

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

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`onprogress`](ZipWriterAddDataOptions.md#onprogress)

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

[`ZipWriterAddDataOptions`](ZipWriterAddDataOptions.md).[`onstart`](ZipWriterAddDataOptions.md#onstart)
