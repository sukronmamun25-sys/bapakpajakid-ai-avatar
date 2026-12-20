import re,sys,subprocess,weasyprint,os
src=open(sys.argv[1]).read()
syms=dict(re.findall(r'<symbol id="(\w+)" viewBox="[^"]+">(.*?)</symbol>',src,re.S))
out=re.sub(r'<use href="#(\w+)"/>',lambda m:syms[m.group(1)],src)
open(sys.argv[2],'w').write(out)
weasyprint.HTML(sys.argv[2],base_url=os.path.dirname(os.path.abspath(sys.argv[2]))).write_pdf(sys.argv[3])
