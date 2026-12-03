# -*- coding: utf-8 -*-
"""
Index all yearbook tables and search for housing, employment, GDP, income.
"""
import os, sys, json, re

def clean_text(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = s.replace('&nbsp;', ' ').replace('&#160;', ' ')
    return ' '.join(s.split())

def main():
    yearbook_dir = "china-relief-atlas/work/evidence/yearbooks"
    files = sorted(os.listdir(yearbook_dir))
    
    table_matches = []
    for f in files:
        if not (f.endswith('.HTM') or f.endswith('.html')):
            continue
        p = os.path.join(yearbook_dir, f)
        try:
            with open(p, 'r', encoding='gbk', errors='ignore') as fp:
                html = fp.read()
        except:
            continue
        
        # Get first few table cells / title
        cells = re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', html, re.I | re.S)
        if not cells:
            continue
        title = clean_text(' '.join(cells[:6]))
        year_match = re.search(r'20\d\d', f)
        yb_year = year_match.group(0) if year_match else ''
        table_matches.append((f, yb_year, title[:80]))
    
    print(f"Parsed {len(table_matches)} HTML tables.")
    
    # Filter by topic
    topics = {
        'unemployment': ['失业', '就业人员'],
        'housing': ['商品房', '住宅', '销售价格'],
        'income': ['可支配收入', '消费支出'],
        'gdp': ['地区生产总值', '人均']
    }
    
    for topic, keywords in topics.items():
        print(f"\n=== Topic: {topic} ===")
        found = [m for m in table_matches if any(k in m[2] for k in keywords)]
        for f, yb_year, t in found:
            print(f"{f} ({yb_year}): {t}")

if __name__ == "__main__":
    main()
