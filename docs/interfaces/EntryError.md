[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / EntryError

# Interface: EntryError

Represents an error raised while processing an archive or one of its entries, decorated with context.

## Extends

- `Error`

## Properties

### corruptedEntry?

> `optional` **corruptedEntry?**: `boolean`

`true` if the zip file is corrupted because the entry data could not be written entirely.

#### Remarks

It is set on the error, so it is absent when the failure reason cannot carry it, i.e. when a
stream is aborted or cancelled with a value that is not an object, or with a frozen one.
[ZipWriter#hasCorruptedEntries](../classes/ZipWriter.md#hascorruptedentries) reports the same thing on the writer and is always set.

***

### entry?

> `optional` **entry?**: [`ZipEntry`](../classes/ZipEntry.md)

The related [ZipEntry](../classes/ZipEntry.md) (filesystem API), set with [EntryError#entryId](#entryid) and
[EntryError#entryName](#entryname) when the data of an entry cannot be read while exporting. The error
is the one the reader of the entry raised, rethrown with its `cause` intact, e.g. the codec error
behind [ERR\_INVALID\_COMPRESSED\_DATA](../variables/ERR_INVALID_COMPRESSED_DATA.md) for an entry imported from a corrupted zip file.

***

### entryErrors?

> `optional` **entryErrors?**: `EntryError`[]

The other entries that also failed, when [ZipDirectoryEntry#exportFileSystemHandle](../classes/ZipDirectoryEntry.md#exportfilesystemhandle) runs
with `concurrent` set to `true` and more than one entry fails (filesystem API). The error it is
set on is not repeated in the list, and failures raised deeper in the tree are flattened into
it, so the list holds every failure of the export except this one.

***

### entryId?

> `optional` **entryId?**: `number`

The id of the related [ZipEntry](../classes/ZipEntry.md) (filesystem API).

***

### entryName?

> `optional` **entryName?**: `string`

The filename of the ZIP entry whose import failed, the name of the related [ZipEntry](../classes/ZipEntry.md),
or the name of the related `FileSystemHandle` when importing
one (filesystem API), relative to the exported entry or to the parent of the handle. Set by the
export methods, [ZipDirectoryEntry#addFileSystemHandle](../classes/ZipDirectoryEntry.md#addfilesystemhandle) and
[ZipDirectoryEntry#exportFileSystemHandle](../classes/ZipDirectoryEntry.md#exportfilesystemhandle), which rethrow the original error rather than
wrapping it, so its `message` stays comparable to the exported `ERR_*` constants.

***

### exportedEntryNames?

> `optional` **exportedEntryNames?**: `string`[]

The names of the files [ZipDirectoryEntry#exportFileSystemHandle](../classes/ZipDirectoryEntry.md#exportfilesystemhandle) finished writing before
it failed, relative to the exported entry (filesystem API). Directories are not listed. Every
other file of the export is either missing or empty, so this is the only way to tell a file the
export completed from one it created but never filled.

***

### message

> **message**: `string`

#### Inherited from

`Error.message`

***

### name

> **name**: `string`

#### Inherited from

`Error.name`

***

### outputSize?

> `optional` **outputSize?**: `number`

The number of bytes of the entry that reached the writer before the failure, set on the errors
raised when a compression or decompression stream fails, i.e. on a corrupt entry, an invalid
CRC32, a reader erroring mid-entry or an aborted signal.

#### Remarks

It is the counterpart of [EntryError#corruptedEntry](#corruptedentry): the first says the entry is
incomplete, this one says how much of it was written, counting the bytes the writer actually
received rather than the bytes the codec produced. Like `corruptedEntry` it is absent when the
failure reason cannot carry it, which does not affect the salvage described in
[ZipWriter#close](../classes/ZipWriter.md#close): zip.js tracks the size of a failed entry on its own, so the offsets of
the entries written afterwards stay correct whatever the reason a stream was aborted with.

When a stream is aborted or cancelled, the reason the caller passed is what reaches the caller
back, unchanged and with its class and its own properties intact whether or not the codec ran in
a worker, and this property is set on that object. So aborting with an error of your own leaves
that error carrying an `outputSize` afterwards, and aborting with a value that cannot take a new
property, e.g. a frozen error or a value that is not an object, simply leaves it unannotated.

***

### overlappingEntry?

> `optional` **overlappingEntry?**: [`Entry`](../type-aliases/Entry.md)

The entry whose data overlaps the data of the entry being read, set on the
[ERR\_OVERLAPPING\_ENTRY](../variables/ERR_OVERLAPPING_ENTRY.md) error raised by [ZipReaderOptions#checkOverlappingEntry](ZipReaderOptions.md#checkoverlappingentry).
It is the only way to identify the other entry of the pair.

***

### reason?

> `optional` **reason?**: `string`

The ambiguity that was detected, set on the [ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md) error raised by
[GetEntriesOptions#strictness](ZipReaderGetEntriesOptions.md#strictness). See [ERR\_AMBIGUOUS\_ARCHIVE](../variables/ERR_AMBIGUOUS_ARCHIVE.md) for the values it takes.

***

### stack?

> `optional` **stack?**: `string`

#### Inherited from

`Error.stack`
