[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / FileEntry

# Interface: FileEntry

Represents a file entry in a zip file (Core API).

## Extends

- [`EntryMetaData`](EntryMetaData.md)

## Properties

### bitFlag?

> `optional` **bitFlag?**: [`EntryBitFlag`](EntryBitFlag.md)

The general purpose bit flag.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`bitFlag`](EntryMetaData.md#bitflag)

***

### comment

> **comment**: `string`

The comment of the entry.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`comment`](EntryMetaData.md#comment)

***

### commentUTF8

> **commentUTF8**: `boolean`

`true` if the comment is encoded in UTF-8.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`commentUTF8`](EntryMetaData.md#commentutf8)

***

### compressedSize

> **compressedSize**: `number`

The size of the compressed data in bytes.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`compressedSize`](EntryMetaData.md#compressedsize)

***

### compressionMethod

> **compressionMethod**: `number`

The compression method.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`compressionMethod`](EntryMetaData.md#compressionmethod)

***

### crc32?

> `optional` **crc32?**: `number`

The CRC-32 checksum of the content. It is `undefined` when the zip file does not store it, e.g. for entries
encrypted with AES in AE-2 format.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`crc32`](EntryMetaData.md#crc32)

***

### creationDate?

> `optional` **creationDate?**: `Date`

The creation date, read from the extra fields of the central directory record or, when it holds none, from
the extra fields of the local file header once the data of the entry has been read.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`creationDate`](EntryMetaData.md#creationdate)

***

### directory

> **directory**: `false`

`false` if the entry is a file.

***

### diskNumberStart

> **diskNumberStart**: `number`

The number of the disk where the entry data starts.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`diskNumberStart`](EntryMetaData.md#disknumberstart)

***

### encrypted

> **encrypted**: `boolean`

`true` if the content of the entry is encrypted.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`encrypted`](EntryMetaData.md#encrypted)

***

### executable

> **executable**: `boolean`

`true` if the entry is an executable file

Always `false` when [EntryMetaData#symlink](EntryMetaData.md#symlink) is `true`: the permissions of a symbolic link
are not meaningful, Unix systems store them as `0o777`. Always `false` when
[DirectoryEntry#directory](DirectoryEntry.md#directory) is `true` too: the execute bits of a directory mean that it can be
searched, and every directory carries them; read [EntryMetaData#unixMode](EntryMetaData.md#unixmode) for the bits themselves.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`executable`](EntryMetaData.md#executable)

***

### externalFileAttributes

> **externalFileAttributes**: `number`

The 32-bit `externalFileAttributes` field is the authoritative on-disk metadata for each entry.
- Upper 16 bits: Unix mode/type (e.g., permissions, file type)
- Low 8 bits: MS-DOS file attributes (e.g., directory, read-only)

When writing, all provided options are merged into this field. When reading, convenience fields are decoded from it.
For most use cases, prefer the high-level options and fields; only advanced users need to manipulate the raw value directly.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`externalFileAttributes`](EntryMetaData.md#externalfileattributes)

***

### extraField?

> `optional` **extraField?**: `Map`\<`number`, \{ `data`: `Uint8Array`; `type`: `number`; \}\>

The extra field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraField`](EntryMetaData.md#extrafield)

***

### extraFieldAES?

> `optional` **extraFieldAES?**: [`EntryExtraFieldAES`](EntryExtraFieldAES.md)

The AES extra field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldAES`](EntryMetaData.md#extrafieldaes)

***

### extraFieldExtendedTimestamp?

> `optional` **extraFieldExtendedTimestamp?**: [`EntryExtraFieldExtendedTimestamp`](EntryExtraFieldExtendedTimestamp.md)

The extended timestamp extra field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldExtendedTimestamp`](EntryMetaData.md#extrafieldextendedtimestamp)

***

### extraFieldInfoZip?

> `optional` **extraFieldInfoZip?**: [`EntryExtraFieldUnix`](EntryExtraFieldUnix.md)

The Info-ZIP New Unix extra field (0x7875), storing variable-length uid/gid in both headers. It takes
precedence over the type 2 extra field (0x7855) when a header carries both.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldInfoZip`](EntryMetaData.md#extrafieldinfozip)

***

### extraFieldLength?

> `optional` **extraFieldLength?**: `number`

The length of the extra field in bytes.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldLength`](EntryMetaData.md#extrafieldlength)

***

### extraFieldNTFS?

> `optional` **extraFieldNTFS?**: [`EntryExtraFieldNTFS`](EntryExtraFieldNTFS.md)

The NTFS extra field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldNTFS`](EntryMetaData.md#extrafieldntfs)

***

### extraFieldPkwareUnix?

> `optional` **extraFieldPkwareUnix?**: [`EntryExtraFieldUnixDates`](EntryExtraFieldUnixDates.md)

The PKWARE Unix extra field (0x000d).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldPkwareUnix`](EntryMetaData.md#extrafieldpkwareunix)

***

### extraFieldUnicodeComment?

> `optional` **extraFieldUnicodeComment?**: [`EntryExtraFieldUnicode`](EntryExtraFieldUnicode.md)

The Unicode comment extra field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldUnicodeComment`](EntryMetaData.md#extrafieldunicodecomment)

***

### extraFieldUnicodePath?

> `optional` **extraFieldUnicodePath?**: [`EntryExtraFieldUnicode`](EntryExtraFieldUnicode.md)

The Unicode path extra field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldUnicodePath`](EntryMetaData.md#extrafieldunicodepath)

***

### extraFieldUnix?

> `optional` **extraFieldUnix?**: [`EntryExtraFieldUnix`](EntryExtraFieldUnix.md)

The Info-ZIP Unix type 2 extra field (0x7855). Its uid/gid are stored in the local file header only, the
central directory version carries no data and merely flags their presence. Its ids are used when the
header holds no New Unix extra field (0x7875).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldUnix`](EntryMetaData.md#extrafieldunix)

***

### extraFieldUnixType1?

> `optional` **extraFieldUnixType1?**: [`EntryExtraFieldUnixDates`](EntryExtraFieldUnixDates.md)

The Info-ZIP Unix type 1 extra field (0x5855).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldUnixType1`](EntryMetaData.md#extrafieldunixtype1)

***

### extraFieldUSDZ?

> `optional` **extraFieldUSDZ?**: [`EntryExtraField`](EntryExtraField.md)

The USDZ extra field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldUSDZ`](EntryMetaData.md#extrafieldusdz)

***

### extraFieldZip64?

> `optional` **extraFieldZip64?**: [`EntryExtraFieldZip64`](EntryExtraFieldZip64.md)

The Zip64 extra field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`extraFieldZip64`](EntryMetaData.md#extrafieldzip64)

***

### filename

> **filename**: `string`

The filename of the entry.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`filename`](EntryMetaData.md#filename)

***

### filenameLength?

> `optional` **filenameLength?**: `number`

The length of the filename in bytes.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`filenameLength`](EntryMetaData.md#filenamelength)

***

### filenameUTF8

> **filenameUTF8**: `boolean`

`true` if the filename is encoded in UTF-8.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`filenameUTF8`](EntryMetaData.md#filenameutf8)

***

### gid?

> `optional` **gid?**: `number`

Unix group id when available.

See [EntryMetaData#uid](EntryMetaData.md#uid) for the fields storing the ids in the local file header only.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`gid`](EntryMetaData.md#gid)

***

### internalFileAttributes

> **internalFileAttributes**: `number`

The internal file attributes (raw).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`internalFileAttributes`](EntryMetaData.md#internalfileattributes)

***

### lastAccessDate?

> `optional` **lastAccessDate?**: `Date`

The last access date, read from the extra fields of the central directory record or, when it holds none, from
the extra fields of the local file header once the data of the entry has been read.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`lastAccessDate`](EntryMetaData.md#lastaccessdate)

***

### lastModDate

> **lastModDate**: `Date`

The last modification date.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`lastModDate`](EntryMetaData.md#lastmoddate)

***

### localDirectory?

> `optional` **localDirectory?**: [`LocalDirectory`](LocalDirectory.md)

The local file header fields, set when the entry data has been read.

The local file header is the only place where the Info-ZIP Unix extra fields type 1 (0x5855) and type 2
(0x7855) store the uid/gid, so this is where they are read for entries carrying just these fields, e.g.
with `entry.localDirectory.extraFieldUnixType1.uid`. The values fill in [EntryMetaData#uid](EntryMetaData.md#uid) and
[EntryMetaData#gid](EntryMetaData.md#gid) only when the central directory gave none, see [EntryMetaData#uid](EntryMetaData.md#uid).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`localDirectory`](EntryMetaData.md#localdirectory)

***

### msdosAttributes?

> `optional` **msdosAttributes?**: `object`

The MS-DOS attribute flags exposed as booleans.

#### archive

> **archive**: `boolean`

#### directory

> **directory**: `boolean`

#### hidden

> **hidden**: `boolean`

#### readOnly

> **readOnly**: `boolean`

#### system

> **system**: `boolean`

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`msdosAttributes`](EntryMetaData.md#msdosattributes)

***

### msdosAttributesRaw?

> `optional` **msdosAttributesRaw?**: `number`

The MS-DOS attributes low byte (raw).
This is the low 8 bits of [EntryMetaData#externalFileAttributes](EntryMetaData.md#externalfileattributes) when present.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`msdosAttributesRaw`](EntryMetaData.md#msdosattributesraw)

***

### msDosCompatible

> **msDosCompatible**: `boolean`

`true` if `internalFileAttributes` and `externalFileAttributes` are compatible with MS-DOS format.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`msDosCompatible`](EntryMetaData.md#msdoscompatible)

***

### offset

> **offset**: `number`

The byte offset of the entry.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`offset`](EntryMetaData.md#offset)

***

### rawBitFlag?

> `optional` **rawBitFlag?**: `number`

The general purpose bit flag (raw).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`rawBitFlag`](EntryMetaData.md#rawbitflag)

***

### rawComment

> **rawComment**: `Uint8Array`

The comment of the entry (raw).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`rawComment`](EntryMetaData.md#rawcomment)

***

### rawCreationDate?

> `optional` **rawCreationDate?**: `number` \| `bigint`

The creation date (raw), as the Windows `FILETIME` value stored in the NTFS extra field. Only defined when
that extra field is present.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`rawCreationDate`](EntryMetaData.md#rawcreationdate)

***

### rawExtraField

> **rawExtraField**: `Uint8Array`

The extra field (raw).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`rawExtraField`](EntryMetaData.md#rawextrafield)

***

### rawFilename

> **rawFilename**: `Uint8Array`

The filename of the entry (raw).

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`rawFilename`](EntryMetaData.md#rawfilename)

***

### rawLastAccessDate?

> `optional` **rawLastAccessDate?**: `number` \| `bigint`

The last access date (raw), as the Windows `FILETIME` value stored in the NTFS extra field. Only defined
when that extra field is present.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`rawLastAccessDate`](EntryMetaData.md#rawlastaccessdate)

***

### rawLastModDate

> **rawLastModDate**: `number` \| `bigint`

The last modification date (raw), as the MS-DOS date and time stored in the header. Unlike
[EntryMetaData#lastModDate](EntryMetaData.md#lastmoddate), it is not replaced by the value of the extended timestamp or NTFS extra
field when one is present (the NTFS value wins over the extended timestamp one, being the finer of the two);
read [EntryMetaData#extraFieldNTFS](EntryMetaData.md#extrafieldntfs) for the raw NTFS value.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`rawLastModDate`](EntryMetaData.md#rawlastmoddate)

***

### setgid?

> `optional` **setgid?**: `boolean`

`true` if the setgid bit is set on the entry.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`setgid`](EntryMetaData.md#setgid)

***

### setuid?

> `optional` **setuid?**: `boolean`

`true` if the setuid bit is set on the entry.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`setuid`](EntryMetaData.md#setuid)

***

### ~~signature?~~

> `optional` **signature?**: `number`

The signature (CRC32 checksum) of the content. It is `undefined` for entries encrypted with AES returned by
[ZipWriter#add](../classes/ZipWriter.md#add).

#### Deprecated

Use [EntryMetaData#crc32](EntryMetaData.md#crc32) instead.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`signature`](EntryMetaData.md#signature)

***

### sticky?

> `optional` **sticky?**: `boolean`

`true` if the sticky bit is set on the entry.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`sticky`](EntryMetaData.md#sticky)

***

### symlink

> **symlink**: `boolean`

`true` if the entry is a symbolic link, i.e. if the Unix file type stored in
[EntryMetaData#externalFileAttributes](EntryMetaData.md#externalfileattributes) is `S_IFLNK` (`0o120000`).

The target of the link is the content of the entry, stored as a path with no trailing NUL
character. It is read like any other entry, e.g. with `entry.getData(new TextWriter())`.

The path is not validated: it can be absolute or escape the archive with `..` segments. It must
be checked before being used to resolve a file.

There is no option to write a symbolic link. Set the file type in
[ZipWriterConstructorOptions#unixMode](ZipWriterConstructorOptions.md#unixmode) instead, i.e. pass `0o120777` with the path of the
target as the content of the entry.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`symlink`](EntryMetaData.md#symlink)

***

### uid?

> `optional` **uid?**: `number`

Unix owner id when available.

The value is read from the central directory. The Info-ZIP Unix extra fields type 1 (0x5855) and type 2
(0x7855) store the ids in the local file header only, so entries carrying just these fields leave the
property undefined until the data has been read, at which point it is filled in from
[EntryMetaData#localDirectory](EntryMetaData.md#localdirectory). The Info-ZIP New Unix extra field (0x7875) and the PKWARE Unix
extra field (0x000d) store the ids in both headers and are unaffected.

#### Remarks

A value read from the central directory is never overwritten by the local file header, since the
type 2 field truncates the ids to 16 bits while the New Unix field does not.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`uid`](EntryMetaData.md#uid)

***

### uncompressedSize

> **uncompressedSize**: `number`

The size of the decompressed data in bytes.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`uncompressedSize`](EntryMetaData.md#uncompressedsize)

***

### unixExternalUpper?

> `optional` **unixExternalUpper?**: `number`

The upper 16-bit portion of [EntryMetaData#externalFileAttributes](EntryMetaData.md#externalfileattributes) when it represents Unix mode bits.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`unixExternalUpper`](EntryMetaData.md#unixexternalupper)

***

### unixMode?

> `optional` **unixMode?**: `number`

Unix mode (st_mode) when available.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`unixMode`](EntryMetaData.md#unixmode)

***

### version

> **version**: `number`

The "Version" field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`version`](EntryMetaData.md#version)

***

### versionMadeBy

> **versionMadeBy**: `number`

The "Version made by" field.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`versionMadeBy`](EntryMetaData.md#versionmadeby)

***

### warnings?

> `optional` **warnings?**: [`ArchiveWarning`](ArchiveWarning.md)[]

The non-fatal diagnostics deposited while reading the entry data, replaced every time the data is read.

#### Remarks

The reasons deposited here relate to the local file header: [WARNING\_MALFORMED\_EXTRA\_FIELD](../variables/WARNING_MALFORMED_EXTRA_FIELD.md) when its
extra field data cannot be fully parsed, and — only when [ZipReaderOptions#checkLocalDirectory](ZipReaderOptions.md#checklocaldirectory) is
disabled, e.g. with `strictness: "tolerant"` — the local file header mismatches the enabled check rejects
with [ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md): [WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_BIT\_FLAG](../variables/WARNING_MISMATCHED_LOCAL_FILE_HEADER_BIT_FLAG.md),
[WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_COMPRESSION\_METHOD](../variables/WARNING_MISMATCHED_LOCAL_FILE_HEADER_COMPRESSION_METHOD.md) and
[WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_CRC32\_OR\_SIZES](../variables/WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES.md), plus
[WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_FILENAME](../variables/WARNING_MISMATCHED_LOCAL_FILE_HEADER_FILENAME.md) when
[ZipReaderOptions#checkLocalFilename](ZipReaderOptions.md#checklocalfilename) is enabled on its own, since disabling
[ZipReaderOptions#checkLocalDirectory](ZipReaderOptions.md#checklocaldirectory) leaves the filename out of the comparison.
[WARNING\_MISMATCHED\_LOCAL\_FILE\_HEADER\_CRC32\_OR\_SIZES](../variables/WARNING_MISMATCHED_LOCAL_FILE_HEADER_CRC32_OR_SIZES.md) is also deposited when the check is enabled, in the
two cases that only [ZipReaderOptions#strictness](ZipReaderOptions.md#strictness) set to `"strict"` rejects, and so is
[WARNING\_MISSING\_ENCRYPTION\_HEADER](../variables/WARNING_MISSING_ENCRYPTION_HEADER.md) when an encrypted entry holds no data. The archive-level
warnings are deposited on [ZipReader#warnings](../classes/ZipReader.md#warnings) instead.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`warnings`](EntryMetaData.md#warnings)

***

### zip64

> **zip64**: `boolean`

`true` if the entry is using Zip64.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`zip64`](EntryMetaData.md#zip64)

***

### zipCrypto

> **zipCrypto**: `boolean`

`true` if the content of the entry is encrypted with the ZipCrypto algorithm.

#### Inherited from

[`EntryMetaData`](EntryMetaData.md).[`zipCrypto`](EntryMetaData.md#zipcrypto)

## Methods

### arrayBuffer()

> **arrayBuffer**(`options?`): `Promise`\<`ArrayBuffer`\>

Retrieves the content of the entry as an `ArrayBuffer` instance

#### Parameters

##### options?

[`EntryGetDataOptions`](EntryGetDataOptions.md)

The options.

#### Returns

`Promise`\<`ArrayBuffer`\>

A promise resolving to an `ArrayBuffer` instance.

***

### getData()

> **getData**\<`Type`\>(`writer`, `options?`): `Promise`\<`Type`\>

Returns the content of the entry

#### Type Parameters

##### Type

`Type`

#### Parameters

##### writer

`WritableStream`\<`any`\> \| [`WritableWriter`](WritableWriter.md) \| [`SplitDataWriterGenerator`](../type-aliases/SplitDataWriterGenerator.md) \| [`Writer`](../classes/Writer.md)\<`Type`\>

The [Writer](../classes/Writer.md) instance used to write the content of the entry.

##### options?

[`EntryGetDataCheckPasswordOptions`](EntryGetDataCheckPasswordOptions.md)

The options.

#### Returns

`Promise`\<`Type`\>

A promise resolving to the type to data associated to `writer`.

#### Remarks

The sizes declared in the zip file are not verified before the content is read. When the zip file comes from an
untrusted source, check [EntryMetaData#uncompressedSize](EntryMetaData.md#uncompressedsize) against the limit your application accepts before
calling this method, and avoid extracting all the entries concurrently. This matters most with
[Uint8ArrayWriter](../classes/Uint8ArrayWriter.md), which allocates its buffer from the declared size.
