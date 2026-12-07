"""Remove CSS rules whose classes are used nowhere in the code (performance audit H1).

A selector is dropped only if one of its classes appears in no .js/.jsx file under
src/ (as text), and the class does not start with a prefix the code builds
dynamically (`is-${…}`, `prefix-${…}`) or one set by libraries (lenis). A rule
goes when all its selectors go; empty @media blocks go too.
Usage: python scripts/prune-css.py [--write] file.css …
"""
import os, re, sys

SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'src')
code = ''
for root, _, fs in os.walk(SRC):
    for f in fs:
        if f.endswith(('.js', '.jsx')):
            code += open(os.path.join(root, f), encoding='utf-8', errors='ignore').read()
# prefixes the code builds at run time: "is-${", "gsg-${", `prefix-${`
dyn = set(re.findall(r'([a-zA-Z][\w-]*-)\$\{', code)) | {'is-', 'has-', 'lenis', 'sr-', 'skip-'}
known = set(re.findall(r'[A-Za-z_][\w-]*', code))

def used(cls):
    return cls in known or any(cls.startswith(p) for p in dyn)

def keep_selector(sel):
    classes = re.findall(r'\.([A-Za-z_][\w-]*)', re.sub(r'\[[^\]]*\]', '', sel))
    return all(used(c) for c in classes)

def prune(css):
    out, i, n, removed = [], 0, len(css), 0
    while i < n:
        # copy comments as they are
        if css.startswith('/*', i):
            j = css.find('*/', i) + 2
            out.append(css[i:j]); i = j; continue
        j = css.find('{', i)
        if j < 0:
            out.append(css[i:]); break
        head = css[i:j]
        # find the matching close brace
        depth, k = 1, j + 1
        while depth and k < n:
            if css.startswith('/*', k):
                k = css.find('*/', k) + 2; continue
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        body = css[j + 1:k - 1]
        h = head.strip()
        if h.startswith('@media') or h.startswith('@supports') or h.startswith('@layer') or h.startswith('@container'):
            inner, r = prune(body)
            removed += r
            if re.sub(r'/\*.*?\*/', '', inner, flags=re.S).strip():
                out.append(head + '{' + inner + '}')
            else:
                removed += len(head) + 2
        elif h.startswith('@'):
            out.append(css[i:k])  # @keyframes, @font-face, @property …
        else:
            lead = head[:len(head) - len(head.lstrip())]
            sels = [s.strip() for s in re.split(r',(?![^()]*\))', h)]
            kept = [s for s in sels if keep_selector(s)]
            if not kept:
                removed += k - i
            else:
                if len(kept) < len(sels):
                    removed += len(h) - len(',\n'.join(kept))
                out.append(lead + ',\n'.join(kept) + ' {' + body + '}')
        i = k
    return ''.join(out), removed

write = '--write' in sys.argv
for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
    css = open(f, encoding='utf-8').read()
    new, removed = prune(css)
    new = re.sub(r'\n{3,}', '\n\n', new)
    print(f'{f}: {len(css)//1024} KB -> {len(new)//1024} KB (removes ~{removed//1024} KB)')
    if write:
        open(f, 'w', encoding='utf-8').write(new)
