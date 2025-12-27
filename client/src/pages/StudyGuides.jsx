import React, { useState, useEffect, useRef } from 'react';
import { useStorage } from '../context/StorageContext';
import { Upload, FileText, Trash2, Eye, X, ChevronLeft, ChevronRight } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

// Set worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;

const StudyGuides = () => {
  const { studyGuides, addStudyGuide, deleteStudyGuide } = useStorage();
  const [isUploading, setIsUploading] = useState(false);
  const [viewingGuide, setViewingGuide] = useState(null);

  // Upload State
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (selected.size > 5 * 1024 * 1024) { // 5MB limit due to LocalStorage
        setError("File size must be less than 5MB");
        setFile(null);
        return;
      }
      setFile(selected);
      setError('');
    }
  };

  const handleUpload = () => {
    if (!title.trim()) return setError("Please enter a title");
    if (!file) return setError("Please select a file");

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result; // Base64 string
      const type = file.name.endsWith('.pdf') ? 'pdf' : (file.name.endsWith('.docx') ? 'docx' : 'unknown');

      if (type === 'unknown') {
        return setError("Only PDF and DOCX files are supported");
      }

      addStudyGuide({
        title,
        content,
        type,
        fileName: file.name
      });

      setIsUploading(false);
      setTitle('');
      setFile(null);
    };
    reader.readAsDataURL(file);
  };

  // Helper component to render guide content
  const GuideViewer = ({ guide, onClose }) => {
    const [docxHtml, setDocxHtml] = useState('');
    const [pdfPageNum, setPdfPageNum] = useState(1);
    const [pdfNumPages, setPdfNumPages] = useState(0);
    const [pdfDoc, setPdfDoc] = useState(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (guide.type === 'docx') {
            // Mammoth conversion
            import('mammoth').then(mammoth => {
                 const base64 = guide.content.split(',')[1];
                 const binaryString = window.atob(base64);
                 const len = binaryString.length;
                 const bytes = new Uint8Array(len);
                 for (let i = 0; i < len; i++) {
                     bytes[i] = binaryString.charCodeAt(i);
                 }

                 mammoth.convertToHtml({ arrayBuffer: bytes.buffer })
                    .then(result => {
                        setDocxHtml(result.value);
                    })
                    .catch(err => console.error(err));
            });
        } else if (guide.type === 'pdf') {
            const loadPdf = async () => {
                try {
                    const loadingTask = pdfjsLib.getDocument(guide.content);
                    const pdf = await loadingTask.promise;
                    setPdfDoc(pdf);
                    setPdfNumPages(pdf.numPages);
                    setPdfPageNum(1);
                } catch (error) {
                    console.error('Error loading PDF:', error);
                }
            };
            loadPdf();
        }
    }, [guide]);

    useEffect(() => {
        const renderPage = async () => {
            if (!pdfDoc || !canvasRef.current) return;

            const page = await pdfDoc.getPage(pdfPageNum);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport: viewport,
            };
            await page.render(renderContext).promise;
        };

        if (guide.type === 'pdf') {
            renderPage();
        }
    }, [pdfDoc, pdfPageNum, guide.type]);

    const changePage = (offset) => {
        setPdfPageNum(prev => Math.min(Math.max(1, prev + offset), pdfNumPages));
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-white w-full h-full max-w-5xl rounded-2xl flex flex-col overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-white z-10">
                    <h3 className="font-bold text-lg text-slate-800">{guide.title}</h3>

                    {guide.type === 'pdf' && (
                        <div className="flex items-center space-x-4">
                             <button
                                onClick={() => changePage(-1)}
                                disabled={pdfPageNum <= 1}
                                className="p-1 hover:bg-slate-100 rounded-full disabled:opacity-30"
                             >
                                <ChevronLeft size={20} />
                             </button>
                             <span className="text-sm font-medium text-slate-600">
                                Page {pdfPageNum} of {pdfNumPages}
                             </span>
                             <button
                                onClick={() => changePage(1)}
                                disabled={pdfPageNum >= pdfNumPages}
                                className="p-1 hover:bg-slate-100 rounded-full disabled:opacity-30"
                             >
                                <ChevronRight size={20} />
                             </button>
                        </div>
                    )}

                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex-1 bg-slate-50 overflow-auto p-8 flex justify-center">
                    {guide.type === 'pdf' ? (
                         <div className="shadow-lg">
                            <canvas ref={canvasRef} className="rounded-lg bg-white" />
                         </div>
                    ) : (
                        <div
                            className="bg-white p-12 shadow-lg min-h-full w-full max-w-3xl prose prose-slate"
                            dangerouslySetInnerHTML={{ __html: docxHtml }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="space-y-6">
       {viewingGuide && <GuideViewer guide={viewingGuide} onClose={() => setViewingGuide(null)} />}

       <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Study Guides</h2>
            <p className="text-slate-500">Centralize your notes and materials.</p>
        </div>
        <button
            onClick={() => setIsUploading(!isUploading)}
            className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm flex items-center transition-colors"
        >
            <Upload size={20} className="mr-2" /> Upload Guide
        </button>
      </div>

      {isUploading && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 max-w-2xl mx-auto">
            <h3 className="font-semibold text-slate-800 mb-4">Upload New Guide</h3>
            {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4">{error}</div>}

            <div className="space-y-4">
                <input
                    type="text"
                    placeholder="Title (e.g., Chapter 1 Notes)"
                    className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-sky-200 focus:border-sky-500 outline-none"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                />
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative">
                    <input
                        type="file"
                        accept=".pdf,.docx"
                        onChange={handleFileChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center pointer-events-none">
                         <Upload size={32} className="text-slate-400 mb-2" />
                         <span className="text-slate-600 font-medium">{file ? file.name : "Click to select PDF or DOCX"}</span>
                         <span className="text-slate-400 text-xs mt-1">Max 5MB</span>
                    </div>
                </div>
                <div className="flex justify-end pt-2">
                    <button onClick={handleUpload} className="bg-sky-600 hover:bg-sky-700 text-white px-6 py-2 rounded-lg font-medium shadow-md transition-colors">
                        Upload
                    </button>
                </div>
            </div>
        </div>
      )}

      {studyGuides.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <div className="bg-sky-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-sky-500">
                <FileText size={32} />
            </div>
            <h3 className="text-lg font-semibold text-slate-700">No guides yet</h3>
            <p className="text-slate-500 max-w-sm mx-auto mt-2 mb-6">Upload your PDF or DOCX study materials.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studyGuides.map(guide => (
                <div key={guide.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col group">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-sky-50 rounded-xl text-sky-600">
                            <FileText size={24} />
                        </div>
                        <button onClick={() => deleteStudyGuide(guide.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 size={18} />
                        </button>
                    </div>

                    <h3 className="text-lg font-bold text-slate-800 mb-1 truncate">{guide.title}</h3>
                    <p className="text-xs text-slate-400 mb-4 uppercase font-bold tracking-wider">{guide.type}</p>

                    <button
                        onClick={() => setViewingGuide(guide)}
                        className="mt-auto w-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg font-medium transition-colors"
                    >
                        <Eye size={18} className="mr-2" /> View
                    </button>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default StudyGuides;
