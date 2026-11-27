p="C:/Users/pator/Desktop/MAKO/backend/alembic/env.py"
s=open(p).read()
# add imports
s=s.replace("from logging.config import fileConfig","from logging.config import fileConfig\nfrom app.core.config import get_settings\nfrom app.db.session import Base\nfrom app.models import *  # noqa")
# set target metadata
s=s.replace("target_metadata = None","target_metadata = Base.metadata")
# replace URL setting block
old="""config.set_main_option("sqlalchemy.url", ...)"""
# Instead modify run_migrations_online to use settings URL
s=s.replace(
'''    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )''',
'''    settings = get_settings()
    connectable = create_async_engine(settings.DATABASE_URL, poolclass=pool.NullPool)''')
# ensure create_async_engine imported
s=s.replace("from sqlalchemy import pool","from sqlalchemy import pool\nfrom sqlalchemy.ext.asyncio import create_async_engine")
open(p,"w").write(s)
print("done")