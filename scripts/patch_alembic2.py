p="C:/Users/pator/Desktop/MAKO/backend/alembic/env.py"
s=open(p).read()
s=s.replace("from sqlalchemy.ext.asyncio import create_async_engine","from sqlalchemy import create_engine")
s=s.replace('''    settings = get_settings()
    connectable = create_async_engine(settings.DATABASE_URL, poolclass=pool.NullPool)

    with connectable.connect() as connection:''',
'''    settings = get_settings()
    url = settings.DATABASE_URL.replace("+aiosqlite","+pysqlite").replace("+asyncpg","+psycopg2")
    connectable = create_engine(url, poolclass=pool.NullPool)

    with connectable.connect() as connection:''')
open(p,"w").write(s)
print("done")