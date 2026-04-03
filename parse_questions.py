import json
import re

def main():
    with open('pdf_texts.json', 'r', encoding='utf-8') as f:
        texts = json.load(f)
        
    all_qs = []
    
    for filename, raw_text in texts.items():
        text = raw_text.replace('\n', ' ')
        
        # Add spaces before numbers that are followed by dots or parenthesis to ensure they are splittable
        text = re.sub(r'(Q?\d{1,2}[\.\)])', r' \1 ', text)
        
        chunks = re.finditer(r'(?:^|\s)(Q?\d{1,2}[\.\)])\s*(.*?)(?=\sQ?\d{1,2}[\.\)]\s|$)', text, re.IGNORECASE)
        for chunk_match in chunks:
            chunk = chunk_match.group(2).strip()
            
            ans_match = re.search(r'(?:Correct\s+)?Answer:\s*([A-Da-d])', chunk, re.IGNORECASE)
            ans = ans_match.group(1).upper() if ans_match else "A"
            if ans_match:
                 chunk = chunk[:ans_match.start()].strip()
                 
            # Add spaces before options to split them properly
            chunk = re.sub(r'([A-Da-d][\.\)])', r' \1 ', chunk)
                 
            opt_a = re.search(r'\s[A-Aa-a][\.\)]\s', chunk)
            if not opt_a: continue
            
            question_text = chunk[:opt_a.start()].strip()
            if not question_text: continue
            
            options_text = chunk[opt_a.start():]
            opt_splits = re.finditer(r'\s([A-Da-d])[\.\)]\s*(.*?)(?=\s[A-Da-d][\.\)]\s|$)', options_text)
            
            options = []
            for o in opt_splits:
                letter = o.group(1).upper()
                text_opt = o.group(2).strip()
                if not any(x['id'] == letter for x in options):
                    options.append({'id': letter, 'text': text_opt})
            
            if len(options) >= 2:
                all_qs.append({
                    'source': filename,
                    'question': question_text,
                    'options': options,
                    'answer': ans
                })
                
    with open('quiz_data.js', 'w', encoding='utf-8') as f:
        f.write("const quizData = " + json.dumps(all_qs, indent=2) + ";")
    print(f"Extracted {len(all_qs)} questions.")

if __name__ == "__main__":
    main()
