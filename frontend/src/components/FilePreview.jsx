import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { SERVER_URL } from '../api/axios';
import { FiX, FiChevronLeft, FiChevronRight, FiDownload, FiFile } from 'react-icons/fi';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const FilePreview = ({ fileUrl, fileName, onClose }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pdfError, setPdfError] = useState(false);

  const fullUrl = `${SERVER_URL}${fileUrl}`;
  const ext = fileName?.split('.').pop()?.toLowerCase() || '';

  const isPdf = ext === 'pdf';
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setPageNumber(1);
    setPdfError(false);
  };

  const onDocumentLoadError = () => {
    setPdfError(true);
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <FiFile style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            <span style={styles.fileName}>{fileName}</span>
          </div>
          <div style={styles.headerRight}>
            <a
              href={fullUrl}
              target="_blank"
              rel="noreferrer"
              style={styles.downloadBtn}
            >
              <FiDownload style={{ marginRight: '4px', verticalAlign: 'middle' }} />
              Download
            </a>
            <button onClick={onClose} style={styles.closeBtn}>
              <FiX size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={styles.content}>
          {isPdf && !pdfError ? (
            <div style={styles.pdfWrapper}>
              <Document
                file={fullUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={<p style={styles.loadingText}>Loading PDF...</p>}
              >
                <Page
                  pageNumber={pageNumber}
                  width={Math.min(window.innerWidth - 120, 700)}
                  renderAnnotationLayer={true}
                  renderTextLayer={true}
                />
              </Document>

              {numPages && (
                <div style={styles.pageNav}>
                  <button
                    onClick={() => setPageNumber(Math.max(1, pageNumber - 1))}
                    disabled={pageNumber <= 1}
                    style={styles.navBtn}
                  >
                    <FiChevronLeft />
                  </button>
                  <span style={styles.pageInfo}>
                    Page {pageNumber} of {numPages}
                  </span>
                  <button
                    onClick={() => setPageNumber(Math.min(numPages, pageNumber + 1))}
                    disabled={pageNumber >= numPages}
                    style={styles.navBtn}
                  >
                    <FiChevronRight />
                  </button>
                </div>
              )}
            </div>
          ) : isImage ? (
            <div style={styles.imageWrapper}>
              <img
                src={fullUrl}
                alt={fileName}
                style={styles.image}
              />
            </div>
          ) : (
            <div style={styles.unsupported}>
              <FiFile size={48} style={{ color: '#a0aec0', marginBottom: '16px' }} />
              <p style={{ fontSize: '16px', color: '#4a5568', fontWeight: '600' }}>
                Preview not available
              </p>
              <p style={{ fontSize: '14px', color: '#718096', marginTop: '8px' }}>
                File type <strong>.{ext}</strong> cannot be previewed in the browser.
              </p>
              <a
                href={fullUrl}
                target="_blank"
                rel="noreferrer"
                style={{ ...styles.downloadBtn, marginTop: '20px', display: 'inline-flex', alignItems: 'center' }}
              >
                <FiDownload style={{ marginRight: '6px' }} />
                Download File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '14px',
    width: '90%',
    maxWidth: '800px',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px 24px',
    borderBottom: '1px solid #e2e8f0',
    backgroundColor: '#f7fafc',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '15px',
    fontWeight: '600',
    color: '#2d3748',
  },
  fileName: {
    maxWidth: '300px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  downloadBtn: {
    backgroundColor: '#ebf8ff',
    color: '#2b6cb0',
    border: '1px solid #bee3f8',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '13px',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
  },
  closeBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    color: '#718096',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '20px',
    display: 'flex',
    justifyContent: 'center',
  },
  pdfWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  pageNav: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    marginTop: '16px',
    padding: '10px 20px',
    backgroundColor: '#f7fafc',
    borderRadius: '8px',
  },
  navBtn: {
    backgroundColor: '#1e3a5f',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 12px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    fontSize: '16px',
  },
  pageInfo: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#4a5568',
  },
  imageWrapper: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    maxWidth: '100%',
    maxHeight: '70vh',
    borderRadius: '8px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.1)',
  },
  unsupported: {
    textAlign: 'center',
    padding: '60px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  loadingText: {
    color: '#718096',
    fontSize: '15px',
    padding: '40px',
    textAlign: 'center',
  },
};

export default FilePreview;
