[**@zip.js/zip.js**](../README.md)

***

[@zip.js/zip.js](../globals.md) / SplitDataWriterGenerator

# Type Alias: SplitDataWriterGenerator

> **SplitDataWriterGenerator** = `AsyncGenerator`\<[`Writer`](../classes/Writer.md)\<`unknown`\> \| [`WritableWriter`](../interfaces/WritableWriter.md) \| `WritableStream`, [`Writer`](../classes/Writer.md)\<`unknown`\> \| [`WritableWriter`](../interfaces/WritableWriter.md) \| `WritableStream` \| `void`\> \| `Generator`\<[`Writer`](../classes/Writer.md)\<`unknown`\> \| [`WritableWriter`](../interfaces/WritableWriter.md) \| `WritableStream`, [`Writer`](../classes/Writer.md)\<`unknown`\> \| [`WritableWriter`](../interfaces/WritableWriter.md) \| `WritableStream` \| `void`\>

Represents a generator, synchronous or asynchronous, of the writers of the disks of a split zip file, see
[SplitDataWriter](../classes/SplitDataWriter.md).

## Remarks

The value it returns when it completes, if any, is the writer of the last disk.
