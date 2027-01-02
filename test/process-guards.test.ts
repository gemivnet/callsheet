import { jest } from '@jest/globals';

const mockAdd = jest.fn();
jest.unstable_mockModule('../src/core.js', () => ({
  formatUnknownError: (e: unknown) => (e instanceof Error ? e.message : JSON.stringify(e)),
  runtimeErrors: { add: mockAdd },
}));

const { installProcessGuards } = await import('../src/process-guards.js');

describe('installProcessGuards', () => {
  const handlers: Record<string, (arg: unknown) => void> = {};
  let onSpy: jest.SpiedFunction<typeof process.on>;
  let exitSpy: jest.SpiedFunction<typeof process.exit>;
  let errSpy: jest.SpiedFunction<typeof console.error>;

  beforeEach(() => {
    mockAdd.mockClear();
    onSpy = jest.spyOn(process, 'on').mockImplementation(((name: string, fn: () => void) => {
      handlers[name] = fn;
      return process;
    }) as never);
    exitSpy = jest.spyOn(process, 'exit').mockImplementation((() => undefined) as never);
    errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    installProcessGuards();
  });

  afterEach(() => {
    onSpy.mockRestore();
    exitSpy.mockRestore();
    errSpy.mockRestore();
  });

  it('keeps going after a stray rejection and says what it was', () => {
    handlers.unhandledRejection({ reason: 'out-of-sync' });
    expect(mockAdd).toHaveBeenCalledWith('unhandled_rejection', '{"reason":"out-of-sync"}');
    expect(exitSpy).not.toHaveBeenCalled();
  });

  it('suppresses the budget library background errors only', () => {
    handlers.uncaughtException(new Error('Cannot read properties of null (reading x)'));
    expect(mockAdd).toHaveBeenCalledWith('actual_budget (background)', expect.any(String));
    expect(exitSpy).not.toHaveBeenCalled();

    handlers.uncaughtException(new Error('something else'));
    expect(exitSpy).toHaveBeenCalledWith(1);
  });
});
