import { DeferredAsyncIterable } from '@lorikeetai/node-sdk/lib/promise';

describe('DeferredAsyncIterable', () => {
  test('yields values pushed before iteration starts', async () => {
    const iterable = new DeferredAsyncIterable<string>();
    iterable.push('a');
    iterable.push('b');

    const iterator = iterable[Symbol.asyncIterator]();

    expect(await iterator.next()).toEqual({ value: 'a', done: false });
    expect(await iterator.next()).toEqual({ value: 'b', done: false });
  });

  test('yields values pushed while the consumer is busy, then waits for more', async () => {
    const iterable = new DeferredAsyncIterable<string>();
    const iterator = iterable[Symbol.asyncIterator]();
    const first = iterator.next();
    iterable.push('a');
    expect(await first).toEqual({ value: 'a', done: false });

    iterable.push('b');
    iterable.push('c');
    expect(await iterator.next()).toEqual({ value: 'b', done: false });
    expect(await iterator.next()).toEqual({ value: 'c', done: false });

    const later = iterator.next();
    iterable.push('d');
    expect(await later).toEqual({ value: 'd', done: false });
  });

  test('finishes after the queued values when completed', async () => {
    const iterable = new DeferredAsyncIterable<string>();
    iterable.push('a');
    iterable.complete();

    const values: string[] = [];
    for await (const value of iterable) values.push(value);

    expect(values).toEqual(['a']);
  });

  test('yields the queued values, then throws, when rejected', async () => {
    const iterable = new DeferredAsyncIterable<string>();
    iterable.push('a');
    iterable.reject(new Error('stream failed'));

    const iterator = iterable[Symbol.asyncIterator]();

    expect(await iterator.next()).toEqual({ value: 'a', done: false });
    await expect(iterator.next()).rejects.toThrow('stream failed');
  });
});
