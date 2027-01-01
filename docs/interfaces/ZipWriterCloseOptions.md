[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ZipWriterCloseOptions

# Interface: ZipWriterCloseOptions

Represents the options passed to [ZipWriter#close](../classes/ZipWriter.md#close) and [ZipWriterStream#close](../classes/ZipWriterStream.md#close).

## Extends

- [`EntryOnprogressOptions`](EntryOnprogressOptions.md)

## Properties

### preventClose?

> `optional` **preventClose?**: `boolean`

`true` to prevent closing of [WritableWriter#writable](WritableWriter.md#writable).

#### Default Value

```ts
false
```

***

### zip64?

> `optional` **zip64?**: `boolean`

`true` to use Zip64 to write the entries directory.

Zip64 is also used when the directory does not fit in the standard record, or when an entry is stored with Zip64.
It is used as well when the last entry of the directory, e.g. its comment, ends with data that other tools would
read as a Zip64 record. Closing the zip file then throws [ERR\_UNSUPPORTED\_FORMAT](../variables/ERR_UNSUPPORTED_FORMAT.md) if the option is set to
`false`. An empty directory is written with Zip64 as well when it follows the data of removed entries.

#### Default Value

```ts
false
```

## Methods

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

[`EntryOnprogressOptions`](EntryOnprogressOptions.md).[`onprogress`](EntryOnprogressOptions.md#onprogress)

***

### signCentralDirectory()?

> `optional` **signCentralDirectory**(`directory`): `Uint8Array`\<`ArrayBufferLike`\> \| `PromiseLike`\<`Uint8Array`\<`ArrayBufferLike`\>\>

The function called for signing the central directory. The returned data (e.g. a PKCS#7 signature computed
over the central directory records) is stored in a digital signature record written between the central
directory and the end of central directory record, and exposed by [ZipReader#digitalSignature](../classes/ZipReader.md#digitalsignature) when
reading the zip file. It must not exceed 64KB, otherwise an [ERR\_INVALID\_SIGNATURE\_DATA](../variables/ERR_INVALID_SIGNATURE_DATA.md) error is
thrown. zip.js stores the data as-is and does not implement the signature computation itself.

#### Parameters

##### directory

`Uint8Array`

The raw data of the central directory records.

#### Returns

`Uint8Array`\<`ArrayBufferLike`\> \| `PromiseLike`\<`Uint8Array`\<`ArrayBufferLike`\>\>

The data of the digital signature record.
