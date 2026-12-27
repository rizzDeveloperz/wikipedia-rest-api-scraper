# Wikipedia REST API

CLI untuk mengambil ringkasan halaman Wikipedia lewat REST API.

## Jalankan CLI

```bash
node wikipedia-rest-api.js --title "Indonesia" --text
node wikipedia-rest-api.js --title "Indonesia"
```

CLI default output JSON. Tambah `--text` kalau mau tampilan lebih mudah dibaca. Lihat `node wikipedia-rest-api.js --help` untuk opsi lain.

## Pakai di bot Node.js (ESM)

```js
import { getSummary } from './wikipedia-rest-api.js';

const data = await getSummary('Indonesia');
console.log(data);
```

Output: objek ringkasan dengan `title`, `description`, `extract`, dan `url`.

## Catatan

- Tidak memerlukan API key untuk endpoint ringkasan publik.
- Nama halaman bisa berubah; gunakan judul halaman Wikipedia yang valid.
- Hormati kebijakan penggunaan Wikipedia.

Node.js 18+ dan `fetch` bawaan; tidak ada dependensi npm. Sumber: Wikipedia REST API (en.wikipedia.org). Proyek ini independen dan tidak berafiliasi dengan pihak ketiga.

Credit: [rizzDeveloperz](https://github.com/rizzDeveloperz).
