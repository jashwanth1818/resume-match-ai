import pymupdf


def extract_text_from_pdf(pdf_file):
    text = ""

    pdf_document = pymupdf.open(stream=pdf_file.read(), filetype="pdf")

    for page in pdf_document:
        text += page.get_text()

    pdf_document.close()

    return text.strip()