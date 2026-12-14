[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / EntryBitFlag

# Interface: EntryBitFlag

Represents the parsed general purpose bit flag of an entry.

## Properties

### dataDescriptor

> **dataDescriptor**: `boolean`

`true` if the entry data is followed by a data descriptor.

***

### languageEncodingFlag

> **languageEncodingFlag**: `boolean`

`true` if the filename and the comment are encoded in UTF-8 (EFS).

***

### level

> **level**: `number`

The compression option bits.

***

### strongEncryption

> **strongEncryption**: `boolean`

`true` if general purpose bit 6 (PKWARE Strong Encryption) is set. This is distinct from WinZip AES.
