import os
from dotenv import load_dotenv
from firecrawl import Firecrawl
from firecrawl.v2.types import ScrapeOptions

load_dotenv()
key = os.getenv("FIRECRAWL_API_KEY", "")
print("Key loaded:", key.startswith("fc-"), "length:", len(key))

fc = Firecrawl(api_key=key)
res = fc.search("software engineer fresher jobs India", limit=2,
                scrape_options=ScrapeOptions(formats=["markdown"]))
for r in res.web or []:
    print(type(r).__name__, bool(getattr(r, "markdown", None)))
print("Results:", len(res.web or []))