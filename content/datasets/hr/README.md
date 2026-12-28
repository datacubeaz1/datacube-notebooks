# HR sample data

Used by the Oracle SQL course on datacube.az: the site turns each file listed
in a lesson's "Datasetlər" field into a SQL table named after the file
(`employees`, `departments`, `dual`).

- `employees.csv` (107 rows) and `departments.csv` (27 rows) come from Oracle's
  HR sample schema, `human_resources/hr_popul.sql`, tag `v19.2` of
  https://github.com/oracle-samples/db-sample-schemas. The people are fictional.
  Newer versions use other names and dates, so keep this version: it matches
  the lesson videos.
- `dual.csv` is a one-row stand-in for Oracle's `DUAL` table.

`departments.csv` is a different file from `../departments.csv` (Instacart).

## Licence of the Oracle sample data

Copyright (c) 2015 Oracle

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
