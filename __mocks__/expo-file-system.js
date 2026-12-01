const virtualFiles = new Map();
const virtualDirs = new Set([
  'file:///mock/documents/',
  'file:///mock/cache/',
]);

const EncodingType = {
  UTF8: 'utf8',
  Base64: 'base64',
};

const documentDirectory = 'file:///mock/documents/';
const cacheDirectory = 'file:///mock/cache/';

const normalizeUri = (uri) => String(uri || '').replace(/\/+$/, '');

const getInfoAsync = jest.fn(async (fileUri) => {
  const key = normalizeUri(fileUri);
  if (virtualFiles.has(key)) {
    const content = virtualFiles.get(key);
    return {
      exists: true,
      isDirectory: false,
      uri: fileUri,
      size: typeof content === 'string' ? content.length : 0,
      modificationTime: Date.now(),
    };
  }
  if (virtualDirs.has(`${key}/`) || virtualDirs.has(key)) {
    return {
      exists: true,
      isDirectory: true,
      uri: fileUri,
      size: 0,
      modificationTime: Date.now(),
    };
  }
  return {
    exists: false,
    isDirectory: false,
    uri: fileUri,
  };
});

const readAsStringAsync = jest.fn(async (fileUri) => {
  const key = normalizeUri(fileUri);
  if (!virtualFiles.has(key)) {
    throw new Error(`File does not exist: ${fileUri}`);
  }
  return virtualFiles.get(key);
});

const writeAsStringAsync = jest.fn(async (fileUri, contents) => {
  const key = normalizeUri(fileUri);
  virtualFiles.set(key, String(contents));
});

const deleteAsync = jest.fn(async (fileUri, options = {}) => {
  const key = normalizeUri(fileUri);
  const existed = virtualFiles.delete(key) || virtualDirs.delete(`${key}/`);
  if (!existed && !options.idempotent) {
    throw new Error(`File does not exist: ${fileUri}`);
  }
});

const makeDirectoryAsync = jest.fn(async (fileUri) => {
  const key = normalizeUri(fileUri);
  virtualDirs.add(`${key}/`);
});

const copyAsync = jest.fn(async ({ from, to }) => {
  const fromKey = normalizeUri(from);
  const toKey = normalizeUri(to);
  const content = virtualFiles.has(fromKey) ? virtualFiles.get(fromKey) : '';
  virtualFiles.set(toKey, content);
});

const moveAsync = jest.fn(async ({ from, to }) => {
  const fromKey = normalizeUri(from);
  const toKey = normalizeUri(to);
  const content = virtualFiles.has(fromKey) ? virtualFiles.get(fromKey) : '';
  virtualFiles.set(toKey, content);
  virtualFiles.delete(fromKey);
});

const readDirectoryAsync = jest.fn(async (dirUri) => {
  const prefix = `${normalizeUri(dirUri)}/`;
  const entries = [];
  for (const key of virtualFiles.keys()) {
    if (key.startsWith(prefix)) {
      const rest = key.slice(prefix.length);
      if (rest && !rest.includes('/')) {
        entries.push(rest);
      }
    }
  }
  return entries;
});

const downloadAsync = jest.fn(async (uri, fileUri) => {
  virtualFiles.set(normalizeUri(fileUri), `downloaded:${uri}`);
  return {
    uri: fileUri,
    status: 200,
    headers: {},
  };
});

const createDownloadResumable = jest.fn((uri, fileUri) => ({
  downloadAsync: jest.fn(async () => downloadAsync(uri, fileUri)),
  pauseAsync: jest.fn(async () => ({})),
  resumeAsync: jest.fn(async () => downloadAsync(uri, fileUri)),
  savable: jest.fn(() => ({ url: uri, fileUri })),
}));

const __resetMockFileSystem = () => {
  virtualFiles.clear();
  virtualDirs.clear();
  virtualDirs.add(documentDirectory);
  virtualDirs.add(cacheDirectory);
};

module.exports = {
  __esModule: true,
  documentDirectory,
  cacheDirectory,
  EncodingType,
  getInfoAsync,
  readAsStringAsync,
  writeAsStringAsync,
  deleteAsync,
  makeDirectoryAsync,
  copyAsync,
  moveAsync,
  readDirectoryAsync,
  downloadAsync,
  createDownloadResumable,
  __resetMockFileSystem,
};
