from pypdf import PdfReader


def read_pdf(file_path):
    reader = PdfReader(file_path)
    text = ""

    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            text += page_text

    return text


def chunk_text(text, chunk_size=500):
    chunks = []

    for i in range(0, len(text), chunk_size):
        chunks.append(text[i:i + chunk_size])

    return chunks


def process_document(file_path):
    # Step 1: Read PDF
    text = read_pdf(file_path)

    # Step 2: Split into chunks
    chunks = chunk_text(text)

    return chunks