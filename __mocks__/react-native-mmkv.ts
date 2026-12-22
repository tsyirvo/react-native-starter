type StoredValue = boolean | number | string;

const createMockStorage = () => {
  const data = new Map<string, StoredValue>();

  return {
    clearAll: () => {
      data.clear();
    },
    contains: (key: string): boolean => data.has(key),
    getAllKeys: (): string[] => [...data.keys()],
    getBoolean: (key: string): boolean | undefined => {
      const value = data.get(key);
      return typeof value === 'boolean' ? value : undefined;
    },
    getNumber: (key: string): number | undefined => {
      const value = data.get(key);
      return typeof value === 'number' ? value : undefined;
    },
    getString: (key: string): string | undefined => {
      const value = data.get(key);
      return typeof value === 'string' ? value : undefined;
    },
    remove: (key: string): boolean => data.delete(key),
    set: (key: string, value: StoredValue) => {
      data.set(key, value);
    },
  };
};

export const createMMKV = jest.fn().mockImplementation(() => createMockStorage());

export type MMKV = ReturnType<typeof createMockStorage>;

export interface Configuration {
  encryptionKey?: string;
  id?: string;
}
