const isAvailableAsync = jest.fn(async () => true);

const shareAsync = jest.fn(async (url, options = {}) => ({
  shared: true,
  url,
  options,
}));

module.exports = {
  __esModule: true,
  isAvailableAsync,
  shareAsync,
};
