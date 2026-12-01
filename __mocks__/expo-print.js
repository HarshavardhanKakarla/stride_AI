const Orientation = {
  portrait: 'portrait',
  landscape: 'landscape',
};

const printToFileAsync = jest.fn(async (options = {}) => ({
  uri: options.uri || 'file:///mock/documents/strideai-report.pdf',
  numberOfPages: 2,
  base64: options.base64 ? 'JVBERi0xLjQgbW9jayBwZGY=' : undefined,
}));

const printAsync = jest.fn(async () => {});

const selectPrinterAsync = jest.fn(async () => ({
  name: 'Mock Printer',
  url: 'ipp://mock-printer.local',
}));

module.exports = {
  __esModule: true,
  Orientation,
  printToFileAsync,
  printAsync,
  selectPrinterAsync,
};
