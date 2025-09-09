#!/bin/bash
# Install PDF processing dependencies and run PDF e-book processor

echo "📚 PDF E-book Processor Setup"
echo "============================"

# Check if we're in a virtual environment
if [[ -z "$VIRTUAL_ENV" && -z "$CONDA_DEFAULT_ENV" ]]; then
    echo "⚠️  Warning: No virtual environment detected"
    echo "Consider activating a virtual environment first:"
    echo "  python -m venv venv && source venv/bin/activate"
    echo ""
    read -p "Continue anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Install PDF processing requirements
echo "📦 Installing PDF processing dependencies..."
pip install -r requirements.pdf.txt

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    echo "Try installing manually:"
    echo "  pip install PyPDF2 PyMuPDF pdfplumber nltk"
    exit 1
fi

echo "✅ Dependencies installed successfully!"
echo ""

# Make scripts executable
chmod +x pdf_ebook_processor.py
chmod +x process_dynamic_spiritual_knowledge.py

echo "🔧 Made scripts executable"
echo ""

# Show usage examples
echo "📖 Usage Examples:"
echo "=================="
echo ""
echo "Process a single PDF e-book:"
echo "  python pdf_ebook_processor.py your_book.pdf"
echo ""
echo "Process all PDFs in a directory:"
echo "  python pdf_ebook_processor.py /path/to/pdf/directory --batch"
echo ""
echo "After processing PDFs, run GraphRAG:"
echo "  python process_dynamic_spiritual_knowledge.py"
echo ""
echo "🎯 Ready to process your spiritual/philosophical PDF e-books!"

# Check if there are PDFs in current directory
if ls *.pdf 1> /dev/null 2>&1; then
    echo ""
    echo "📚 Found PDF files in current directory:"
    ls -1 *.pdf | head -5
    if [ $(ls -1 *.pdf | wc -l) -gt 5 ]; then
        echo "... and more"
    fi
    echo ""
    read -p "Process these PDFs now? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🚀 Processing PDFs..."
        python pdf_ebook_processor.py . --batch --max-chunks 30
    fi
fi

echo ""
echo "✨ Setup complete! Your PDF e-books are ready for GraphRAG processing."
