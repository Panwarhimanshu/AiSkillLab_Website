# Learning Academy blueprint

Open `index.html` for the readable version. The other files are the source for developers.

Run the database and its tests with PostgreSQL 18 and pgvector:

    createdb academy_test
    psql -v ON_ERROR_STOP=1 -d academy_test -f database/schema.sql -f database/rules-test.sql

The last line must say `all rules hold`. The tests undo themselves.

`index.html` is a snapshot. When you change a source file, change the matching text there too.
