import glob
from pypdf import PdfReader
import json

def extract_pdf_texts():
    texts = {}
    for filename in glob.glob("*.pdf"):
        try:
            reader = PdfReader(filename)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            texts[filename] = text
        except Exception as e:
            print(f"Error reading {filename}: {e}")
            
    with open("pdf_texts.json", "w", encoding="utf-8") as f:
        json.dump(texts, f, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    extract_pdf_texts()
