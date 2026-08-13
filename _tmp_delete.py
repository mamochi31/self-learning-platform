import os
paths = [
    "apps/web/app/books/components/book-list-client-unoptimized.tsx",
    "apps/web/app/books/components/_delete_tmp.sh",
]
for p in paths:
    try:
        os.remove(p)
        print("removed", p)
    except FileNotFoundError:
        print("missing", p)
