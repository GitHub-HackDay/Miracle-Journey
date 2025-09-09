#!/usr/bin/env python3
"""
PDF E-book Processor for GraphRAG
Extracts and processes spiritual/philosophical texts from PDF files for GraphRAG ingestion.
"""

import os
import sys
import re
from pathlib import Path
from typing import List, Dict, Tuple, Optional
import hashlib

try:
    import PyPDF2
    import fitz  # PyMuPDF
    from pdfplumber import PDF
    import nltk
    from nltk.tokenize import sent_tokenize, word_tokenize
    from nltk.corpus import stopwords
except ImportError as e:
    print(f"Missing required library: {e}")
    print("Install with: pip install PyPDF2 PyMuPDF pdfplumber nltk")
    sys.exit(1)

class PDFEbookProcessor:
    """Extract and process spiritual/philosophical content from PDF e-books."""
    
    def __init__(self, output_dir: str = "./data/input"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.setup_nltk()
        
    def setup_nltk(self):
        """Download required NLTK data."""
        try:
            nltk.data.find('tokenizers/punkt')
            nltk.data.find('corpora/stopwords')
        except LookupError:
            print("Downloading NLTK data...")
            nltk.download('punkt', quiet=True)
            nltk.download('stopwords', quiet=True)
    
    def extract_text_pypdf2(self, pdf_path: str) -> str:
        """Extract text using PyPDF2 (basic extraction)."""
        text = ""
        try:
            with open(pdf_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                for page_num in range(len(pdf_reader.pages)):
                    page = pdf_reader.pages[page_num]
                    text += page.extract_text() + "\n"
        except Exception as e:
            print(f"PyPDF2 extraction failed: {e}")
        return text
    
    def extract_text_pymupdf(self, pdf_path: str) -> str:
        """Extract text using PyMuPDF (better for complex layouts)."""
        text = ""
        try:
            doc = fitz.open(pdf_path)
            for page_num in range(doc.page_count):
                page = doc[page_num]
                text += page.get_text() + "\n"
            doc.close()
        except Exception as e:
            print(f"PyMuPDF extraction failed: {e}")
        return text
    
    def extract_text_pdfplumber(self, pdf_path: str) -> str:
        """Extract text using pdfplumber (best for tables and structured content)."""
        text = ""
        try:
            with PDF.open(pdf_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            print(f"pdfplumber extraction failed: {e}")
        return text
    
    def extract_text_multi_method(self, pdf_path: str) -> str:
        """Try multiple extraction methods and return the best result."""
        methods = [
            ("PyMuPDF", self.extract_text_pymupdf),
            ("pdfplumber", self.extract_text_pdfplumber),
            ("PyPDF2", self.extract_text_pypdf2)
        ]
        
        best_text = ""
        best_score = 0
        
        for method_name, method_func in methods:
            try:
                text = method_func(pdf_path)
                score = len(text) + text.count(' ') * 0.1  # Prefer longer, word-rich text
                
                print(f"  {method_name}: {len(text)} chars, score: {score:.1f}")
                
                if score > best_score:
                    best_text = text
                    best_score = score
                    
            except Exception as e:
                print(f"  {method_name}: Failed - {e}")
        
        return best_text
    
    def clean_extracted_text(self, text: str) -> str:
        """Clean and normalize extracted text."""
        if not text:
            return ""
        
        # Remove excessive whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Remove page numbers and headers/footers (common patterns)
        text = re.sub(r'\n\s*\d+\s*\n', '\n', text)  # Page numbers on separate lines
        text = re.sub(r'Page \d+', '', text)
        
        # Remove excessive line breaks
        text = re.sub(r'\n{3,}', '\n\n', text)
        
        # Fix common OCR issues
        text = text.replace('—', '-')
        text = text.replace('"', '"').replace('"', '"')
        text = text.replace(''', "'").replace(''', "'")
        
        # Remove non-printable characters except basic punctuation
        text = re.sub(r'[^\x20-\x7E\n\t]', '', text)
        
        return text.strip()
    
    def detect_content_type(self, text: str) -> str:
        """Detect if content is spiritual/philosophical."""
        spiritual_keywords = [
            'meditation', 'consciousness', 'enlightenment', 'spiritual', 'divine',
            'soul', 'chakra', 'karma', 'dharma', 'yoga', 'zen', 'buddha', 'god',
            'sacred', 'holy', 'prayer', 'mystical', 'transcendence', 'awareness',
            'wisdom', 'philosophy', 'metaphysical', 'esoteric', 'occult', 'magic',
            'ritual', 'ceremony', 'temple', 'monastery', 'guru', 'teacher', 'master'
        ]
        
        text_lower = text.lower()
        spiritual_count = sum(1 for keyword in spiritual_keywords if keyword in text_lower)
        
        if spiritual_count > 10:
            return "highly_spiritual"
        elif spiritual_count > 5:
            return "spiritual"
        elif spiritual_count > 2:
            return "philosophical"
        else:
            return "general"
    
    def split_into_chunks(self, text: str, chunk_size: int = 1500, overlap: int = 200) -> List[Dict[str, str]]:
        """Split text into overlapping chunks suitable for GraphRAG."""
        if not text:
            return []
        
        # Split into sentences for better chunk boundaries
        sentences = sent_tokenize(text)
        chunks = []
        current_chunk = ""
        current_size = 0
        
        for sentence in sentences:
            sentence_size = len(sentence)
            
            # If adding this sentence exceeds chunk size, save current chunk
            if current_size + sentence_size > chunk_size and current_chunk:
                chunks.append({
                    'content': current_chunk.strip(),
                    'size': current_size,
                    'sentences': len(current_chunk.split('. '))
                })
                
                # Start new chunk with overlap
                overlap_text = self._get_overlap_text(current_chunk, overlap)
                current_chunk = overlap_text + " " + sentence
                current_size = len(current_chunk)
            else:
                current_chunk += " " + sentence
                current_size += sentence_size
        
        # Add the final chunk
        if current_chunk.strip():
            chunks.append({
                'content': current_chunk.strip(),
                'size': current_size,
                'sentences': len(current_chunk.split('. '))
            })
        
        return chunks
    
    def _get_overlap_text(self, text: str, overlap_size: int) -> str:
        """Get the last overlap_size characters, ending at sentence boundary."""
        if len(text) <= overlap_size:
            return text
        
        overlap_text = text[-overlap_size:]
        # Find the last sentence boundary
        last_period = overlap_text.rfind('. ')
        if last_period > 0:
            return overlap_text[last_period + 2:]
        return overlap_text
    
    def extract_metadata(self, pdf_path: str) -> Dict[str, str]:
        """Extract PDF metadata."""
        metadata = {}
        try:
            with open(pdf_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                if pdf_reader.metadata:
                    metadata = {
                        'title': pdf_reader.metadata.get('/Title', ''),
                        'author': pdf_reader.metadata.get('/Author', ''),
                        'subject': pdf_reader.metadata.get('/Subject', ''),
                        'creator': pdf_reader.metadata.get('/Creator', ''),
                        'producer': pdf_reader.metadata.get('/Producer', ''),
                        'creation_date': str(pdf_reader.metadata.get('/CreationDate', '')),
                        'modification_date': str(pdf_reader.metadata.get('/ModDate', ''))
                    }
        except Exception as e:
            print(f"Metadata extraction failed: {e}")
        
        return metadata
    
    def process_pdf(self, pdf_path: str, max_chunks: int = 50) -> Dict[str, any]:
        """Process a single PDF file and create GraphRAG input files."""
        pdf_path = Path(pdf_path)
        if not pdf_path.exists():
            raise FileNotFoundError(f"PDF file not found: {pdf_path}")
        
        print(f"🔍 Processing PDF: {pdf_path.name}")
        
        # Extract metadata
        metadata = self.extract_metadata(str(pdf_path))
        book_title = metadata.get('title', pdf_path.stem)
        book_author = metadata.get('author', 'Unknown')
        
        print(f"  📖 Title: {book_title}")
        print(f"  ✍️  Author: {book_author}")
        
        # Extract text using multiple methods
        print("  🔤 Extracting text...")
        raw_text = self.extract_text_multi_method(str(pdf_path))
        
        if not raw_text:
            raise ValueError("Failed to extract text from PDF")
        
        # Clean the text
        print("  🧹 Cleaning text...")
        clean_text = self.clean_extracted_text(raw_text)
        
        # Detect content type
        content_type = self.detect_content_type(clean_text)
        print(f"  🏷️  Content type: {content_type}")
        
        # Split into chunks
        print("  ✂️  Splitting into chunks...")
        chunks = self.split_into_chunks(clean_text, chunk_size=1500, overlap=200)
        
        # Limit chunks if requested
        if max_chunks and len(chunks) > max_chunks:
            chunks = chunks[:max_chunks]
            print(f"  ⚠️  Limited to {max_chunks} chunks (original: {len(chunks)})")
        
        print(f"  📄 Created {len(chunks)} chunks")
        
        # Generate filenames based on book title
        safe_title = re.sub(r'[^\w\s-]', '', book_title).strip()
        safe_title = re.sub(r'[-\s]+', '_', safe_title)[:50]  # Max 50 chars
        
        # Create output files
        created_files = []
        for i, chunk in enumerate(chunks):
            filename = f"{safe_title}_chunk_{i+1:03d}.txt"
            file_path = self.output_dir / filename
            
            # Create file content with metadata header
            file_content = f"""Source: {book_title}
Author: {book_author}
Content Type: {content_type}
Chunk: {i+1}/{len(chunks)}
Size: {chunk['size']} characters
Sentences: {chunk['sentences']}

---

{chunk['content']}"""
            
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(file_content)
            
            created_files.append(str(file_path))
        
        # Create summary file
        summary_filename = f"{safe_title}_SUMMARY.txt"
        summary_path = self.output_dir / summary_filename
        
        summary_content = f"""PDF Processing Summary
====================

Original File: {pdf_path.name}
Title: {book_title}
Author: {book_author}
Content Type: {content_type}

Text Statistics:
- Raw text length: {len(raw_text):,} characters
- Clean text length: {len(clean_text):,} characters
- Total chunks created: {len(chunks)}
- Average chunk size: {sum(c['size'] for c in chunks) // len(chunks)} characters

Metadata:
{chr(10).join(f'- {k}: {v}' for k, v in metadata.items() if v)}

Files Created:
{chr(10).join(f'- {Path(f).name}' for f in created_files)}

GraphRAG Input Ready: ✅
"""
        
        with open(summary_path, 'w', encoding='utf-8') as f:
            f.write(summary_content)
        
        return {
            'pdf_path': str(pdf_path),
            'title': book_title,
            'author': book_author,
            'content_type': content_type,
            'raw_text_length': len(raw_text),
            'clean_text_length': len(clean_text),
            'chunks_created': len(chunks),
            'files_created': created_files + [str(summary_path)],
            'summary_path': str(summary_path),
            'metadata': metadata
        }
    
    def process_multiple_pdfs(self, pdf_directory: str, pattern: str = "*.pdf", max_chunks_per_pdf: int = 50) -> List[Dict]:
        """Process multiple PDF files from a directory."""
        pdf_dir = Path(pdf_directory)
        if not pdf_dir.exists():
            raise FileNotFoundError(f"Directory not found: {pdf_directory}")
        
        pdf_files = list(pdf_dir.glob(pattern))
        if not pdf_files:
            print(f"No PDF files found in {pdf_directory} matching pattern '{pattern}'")
            return []
        
        print(f"📚 Found {len(pdf_files)} PDF files to process")
        
        results = []
        for pdf_file in pdf_files:
            try:
                result = self.process_pdf(str(pdf_file), max_chunks_per_pdf)
                results.append(result)
                print(f"✅ Successfully processed: {pdf_file.name}")
            except Exception as e:
                print(f"❌ Failed to process {pdf_file.name}: {e}")
                results.append({
                    'pdf_path': str(pdf_file),
                    'error': str(e),
                    'success': False
                })
        
        return results
    
    def create_graphrag_batch_file(self, results: List[Dict], output_path: str = "process_pdf_batch.py") -> str:
        """Create a batch processing script for GraphRAG."""
        
        successful_results = [r for r in results if 'files_created' in r]
        total_files = sum(len(r['files_created']) - 1 for r in successful_results)  # -1 for summary files
        
        script_content = f"""#!/usr/bin/env python3
\"\"\"
Batch process {len(successful_results)} processed PDF e-books through GraphRAG
Total text files: {total_files}
\"\"\"

from astrology.mytreya_graphrag_config import GraphRAGPipeline, GraphRAGConfig

def main():
    print("📚 Processing {len(successful_results)} PDF e-books through GraphRAG")
    print(f"📄 Total text files: {total_files}")
    
    # Initialize enhanced pipeline
    config = GraphRAGConfig()
    pipeline = GraphRAGPipeline(config)
    
    # Setup directories
    pipeline.setup_directories()
    
    # Book information
    books = [
"""

        for result in successful_results:
            script_content += f"""        {{
            'title': '{result['title']}',
            'author': '{result['author']}',
            'content_type': '{result['content_type']}',
            'chunks': {result['chunks_created']},
            'files': {len([f for f in result['files_created'] if not f.endswith('_SUMMARY.txt')])}
        }},
"""

        script_content += f"""    ]
    
    for i, book in enumerate(books, 1):
        print(f"{{i}}/{len(books)}: {{book['title']}} by {{book['author']}}")
        print(f"   Type: {{book['content_type']}}, Chunks: {{book['chunks']}}")
    
    print("\\n🚀 Ready for GraphRAG processing!")
    print("Next steps:")
    print("1. Run: graphrag index --root . --verbose")
    print("2. Analyze categories: pipeline.analyze_discovered_categories()")
    print("3. Load to Weaviate: pipeline.load_results_to_weaviate()")
    
    return pipeline

if __name__ == "__main__":
    pipeline = main()
"""
        
        script_path = Path(output_path)
        with open(script_path, 'w', encoding='utf-8') as f:
            f.write(script_content)
        
        # Make executable
        os.chmod(script_path, 0o755)
        
        return str(script_path)


def main():
    """Command-line interface for PDF processing."""
    import argparse
    
    parser = argparse.ArgumentParser(description="Process PDF e-books for GraphRAG")
    parser.add_argument("pdf_path", help="Path to PDF file or directory")
    parser.add_argument("--output-dir", default="./data/input", help="Output directory for text files")
    parser.add_argument("--max-chunks", type=int, default=50, help="Maximum chunks per PDF")
    parser.add_argument("--batch", action="store_true", help="Process directory of PDFs")
    
    args = parser.parse_args()
    
    processor = PDFEbookProcessor(args.output_dir)
    
    if args.batch or Path(args.pdf_path).is_dir():
        print(f"📁 Batch processing PDFs from: {args.pdf_path}")
        results = processor.process_multiple_pdfs(args.pdf_path, max_chunks_per_pdf=args.max_chunks)
        
        # Create batch processing script
        if results:
            batch_script = processor.create_graphrag_batch_file(results)
            print(f"\\n📜 Created batch processing script: {batch_script}")
    else:
        print(f"📄 Processing single PDF: {args.pdf_path}")
        result = processor.process_pdf(args.pdf_path, args.max_chunks)
        print(f"\\n✅ Processing complete!")
        print(f"📊 Created {result['chunks_created']} chunks from '{result['title']}'")
    
    print(f"\\n🎯 Files ready for GraphRAG in: {processor.output_dir}")
    print("Next: Run 'python process_dynamic_spiritual_knowledge.py' to process through GraphRAG")


if __name__ == "__main__":
    main()
