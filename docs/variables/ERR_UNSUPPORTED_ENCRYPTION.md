[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / ERR\_UNSUPPORTED\_ENCRYPTION

# Variable: ERR\_UNSUPPORTED\_ENCRYPTION

> `const` **ERR\_UNSUPPORTED\_ENCRYPTION**: `string`

Unsupported encryption error. The raw bytes of a PKWARE Strong Encryption entry can be read with
`passThrough: true`, but [ZipWriter#add](../classes/ZipWriter.md#add) with a source [ZipWriterAddDataOptions#entry](../interfaces/ZipWriterAddDataOptions.md#entry)
and filesystem ZIP exports cannot recreate the encryption headers for those bytes.
