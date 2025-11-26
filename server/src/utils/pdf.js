let PDFParse;

const ensurePdfParse = () => {
  if (PDFParse) {
    return PDFParse;
  }

  if (typeof DOMMatrix === 'undefined') {
    // pdf-parse relies on DOMMatrix; provide a lightweight polyfill in Node.
    // eslint-disable-next-line global-require
    const { DOMMatrix: DomMatrixPolyfill } = require('dommatrix');
    // eslint-disable-next-line no-global-assign
    global.DOMMatrix = DomMatrixPolyfill;
  }

  ({ PDFParse } = require('pdf-parse'));
  return PDFParse;
};

const extractTextFromPdf = async (buffer) => {
  if (!Buffer.isBuffer(buffer)) {
    throw new TypeError('PDF buffer is required.');
  }

  const Parser = ensurePdfParse();
  const parser = new Parser({ data: buffer });

  try {
    const result = await parser.getText();

    return {
      text: result?.text ?? '',
      numpages: result?.total ?? result?.pages?.length ?? null,
      numrender: result?.pages?.length ?? null
    };
  } finally {
    if (typeof parser.destroy === 'function') {
      await parser.destroy().catch(() => {});
    }
  }
};

module.exports = {
  extractTextFromPdf
};
