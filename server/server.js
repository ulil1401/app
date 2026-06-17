const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Database - simpan di folder server
const dbPath = path.join(__dirname, 'inventory.db');
const db = new Database(dbPath);

// Buat tabel jika belum ada
db.exec(`
  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_barang TEXT NOT NULL,
    kode_barang TEXT,
    jumlah INTEGER NOT NULL DEFAULT 0,
    satuan TEXT DEFAULT 'pcs',
    kategori TEXT,
    keterangan TEXT,
    harga_beli REAL,
    harga_jual REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Migrasi sederhana: tambahkan kolom jika database lama belum punya
try { db.exec('ALTER TABLE inventory ADD COLUMN harga_beli REAL'); } catch (_) {}
try { db.exec('ALTER TABLE inventory ADD COLUMN harga_jual REAL'); } catch (_) {}

// Tabel kontak (pemasok / pihak yang bisa dihubungi)
db.exec(`
  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama TEXT NOT NULL,
    barang TEXT,
    telepon TEXT,
    email TEXT,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Tabel pricelist
db.exec(`
  CREATE TABLE IF NOT EXISTS pricelist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kategori TEXT NOT NULL,
    nama_item TEXT NOT NULL,
    satuan TEXT,
    harga REAL NOT NULL DEFAULT 0,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Tabel log perubahan harga pricelist
db.exec(`
  CREATE TABLE IF NOT EXISTS pricelist_price_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pricelist_id INTEGER NOT NULL,
    harga_lama REAL,
    harga_baru REAL NOT NULL,
    sumber TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (pricelist_id) REFERENCES pricelist(id) ON DELETE CASCADE
  )
`);

// Tabel info update kecil (kontak + tipe barang)
db.exec(`
  CREATE TABLE IF NOT EXISTS info_updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    judul TEXT NOT NULL,
    detail TEXT,
    kontak TEXT,
    tipe_barang TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Tabel log - untuk mencatat setiap perubahan stok dan keuangan
db.exec(`
  CREATE TABLE IF NOT EXISTS stock_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stock_id INTEGER NOT NULL,
    tipe_transaksi TEXT NOT NULL,
    jumlah INTEGER NOT NULL,
    jumlah_sebelum INTEGER,
    jumlah_sesudah INTEGER,
    harga_per_item REAL,
    total_harga REAL,
    keterangan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (stock_id) REFERENCES inventory(id) ON DELETE CASCADE
  )
`);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ====== UTILITY FUNCTIONS ======

// Function untuk mendapatkan kode kategori (2 digit pertama)
function getKategoriCode(kategori) {
  const categoryMap = {
    'DAGING': '01', 'TELUR': '01', 'HEWAN': '01',
    'BUMBU': '02', 'REMPAH': '02', 'MASALA': '02',
    'SAYUR': '03', 'BUAH': '03', 'SAYURAN': '03', 'SAYURAN & BUAH': '03',
    'MINYAK': '04', 'LEMAK': '04', 'GHEE': '04',
    'BERAS': '05', 'TEPUNG': '05', 'PASTA': '05', 'NOODLES': '05',
    'GULA': '06', 'GARAM': '06', 'PEMANIS': '06',
    'LAINNYA': '99'
  };
  const upperKat = String(kategori || 'LAINNYA').toUpperCase();
  for (const [key, code] of Object.entries(categoryMap)) {
    if (upperKat.includes(key)) return code;
  }
  return '99';
}

// Function untuk auto-generate kode barang: XX### (2 digit kategori + 3 digit sequence)
function generateKodeBarang(kategori) {
  const katCode = getKategoriCode(kategori);
  
  // Ambil semua kode barang yang dimulai dengan kategori ini
  const existing = db.prepare(`
    SELECT kode_barang FROM inventory 
    WHERE kode_barang LIKE ? 
    ORDER BY kode_barang DESC 
    LIMIT 1
  `).get(katCode + '%');
  
  let nextSeq = 1;
  if (existing && existing.kode_barang) {
    // Ekstrak 3 digit terakhir dan increment
    const lastThreeDigits = parseInt(existing.kode_barang.substring(2), 10);
    if (!isNaN(lastThreeDigits)) {
      nextSeq = lastThreeDigits + 1;
    }
  }
  
  // Format: XX### (2 digit kategori + 3 digit sequence dengan leading zeros)
  return katCode + String(nextSeq).padStart(3, '0');
}

// Function untuk menyimpan log transaksi
function logTransaksi(stockId, tipTransaksi, jumlah, jumlahSebelum, jumlahSesudah, hargaPerItem, keterangan) {
  try {
    const totalHarga = hargaPerItem ? (jumlah * hargaPerItem) : null;
    db.prepare(`
      INSERT INTO stock_log 
      (stock_id, tipe_transaksi, jumlah, jumlah_sebelum, jumlah_sesudah, harga_per_item, total_harga, keterangan)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(stockId, tipTransaksi, jumlah, jumlahSebelum, jumlahSesudah, hargaPerItem, totalHarga, keterangan);
  } catch (err) {
    console.error('Error logging:', err);
  }
}

function seedPricelistData() {
  const seed = [
    ['ROTI', 'Roti Bun/burger Mini', 'biji', 1000],
    ['ROTI', 'Roti Bun/burger Besar', 'biji', 1300],
    ['ROTI', 'Roti hotdog', 'biji', 1300],
    ['LAIN-LAIN', 'Edamame', 'kg', 19000],
    ['LAIN-LAIN', 'Krupuk Udang Finna', 'box', 110000],
    ['LAIN-LAIN', 'Mix Vegetables', 'kg', 24000],
    ['LAIN-LAIN', 'Jagung Pipil', 'kg', 24000],
    ['LAIN-LAIN', 'Kripik Tempe ori', 'kg', 60000],
    ['LAIN-LAIN', 'Lontong', 'pcs', 1100],
    ['LAIN-LAIN', 'Rolade sapi', 'pcs', 14000],
    ['LAIN-LAIN', 'Rolade ayam', 'pcs', 11000],
    ['LAIN-LAIN', 'Pentol Ayam', 'kg', 45000],
    ['SAYUR MAYUR', 'Kubis', 'kg', 7000],
    ['SAYUR MAYUR', 'Kubis Ungu', 'kg', 34000],
    ['SAYUR MAYUR', 'Pokcoy', 'kg', 9000],
    ['SAYUR MAYUR', 'Kacang Tanah kupas', 'kg', 38000],
    ['SAYUR MAYUR', 'Kacang Tanah kulit', 'kg', 14000],
    ['SAYUR MAYUR', 'Kacang Ijo', 'kg', 30000],
    ['SAYUR MAYUR', 'Tomat', 'kg', 9000],
    ['SAYUR MAYUR', 'Selada Air', 'kg', 45000],
    ['SAYUR MAYUR', 'Timun', 'kg', 5000],
    ['SAYUR MAYUR', 'Cabe Merah Besar', 'kg', 43000],
    ['SAYUR MAYUR', 'Kacang Panjang', 'kg', 9000],
    ['SAYUR MAYUR', 'Buncis', 'kg', 16000],
    ['SAYUR MAYUR', 'Santong/Sawi Putih', 'kg', 14000],
    ['SAYUR MAYUR', 'Sayur Manis', 'kg', 8000],
    ['SAYUR MAYUR', 'Sere isi 10', 'ikat', 5000],
    ['SAYUR MAYUR', 'Gula Merah', 'kg', 21000],
    ['SAYUR MAYUR', 'Kemiri', 'kg', 44000],
    ['SAYUR MAYUR', 'Jahe', 'kg', 15000],
    ['SAYUR MAYUR', 'Sledri', 'kg', 36000],
    ['SAYUR MAYUR', 'Kecambah Sayur', 'kg', 14000],
    ['SAYUR MAYUR', 'Daun jeruk', 'kg', 31000],
    ['SAYUR MAYUR', 'Kemangi', 'ikat', 6000],
    ['SAYUR MAYUR', 'Kentang BB', 'kg', 12000],
    ['SAYUR MAYUR', 'Kentang Besar', 'kg', 16000],
    ['SAYUR MAYUR', 'Wortel', 'kg', 17000],
    ['TELUR', 'Telur Bebek Asin (Mateng)', 'biji', 2400],
    ['TELUR', 'Telur Ayam Asin (Mateng)', 'biji', 2100],
    ['TELUR', 'Telur Ayam', 'kg', 24000],
    ['TELUR', 'Telur Puyuh', 'kg', 28000],
    ['DAGING', 'Ayam Pecel', 'kg', 30000],
    ['DAGING', 'Ayam Fillet kulit', 'kg', 40000],
    ['DAGING', 'Ayam giling', 'kg', 45000],
    ['DAGING', 'Daging sapi utuh fresh', 'kg', 125000],
    ['DAGING', 'Daging sapi slice', '500gr', 53000],
    ['DAGING', 'Ikan Dori glazing', 'kg', 40000],
    ['DAGING', 'Ikan Tuna Fillet fresh', 'kg', 65000],
    ['DAGING', 'Ikan Tuna utuh', 'kg', 45000],
    ['DAGING', 'Ikan Tuna Cube', '500gr', 43000],
    ['DAGING', 'Salmon fillet', 'kg', 60000],
    ['DAGING', 'Lele utuh bersih', 'kg', 25000],
    ['DAGING', 'Lele fillet', 'kg', 55000],
    ['DAGING', 'Cumi fresh', 'kg', 58000],
    ['DAGING', 'Cumi Ring', 'kg', 68000],
    ['DAGING', 'Udang Size 60', 'kg', 78000],
    ['DAGING', 'Udang Size 70', 'kg', 73000],
    ['DAGING', 'Udang Size 80', 'kg', 71000],
    ['DAGING', 'Ebi Furai', 'pack', 18000],
    ['DAGING', 'Bandeng Presto', 'pack', 12000],
    ['BUAH', 'Pear Century', 'box', 280000],
    ['BUAH', 'Pear Yalie 80s', 'box', 255000],
    ['BUAH', 'Pear Pachkam', 'box', 220000],
    ['BUAH', 'Anggur Merah Ausie', 'box', 450000],
    ['BUAH', 'Anggur Relis hijau', 'box', 550000],
    ['BUAH', 'Anggur Jari Shapire', 'box', 310000],
    ['BUAH', 'Apel Fuji 125/138/150', 'box', 440000],
    ['BUAH', 'Apel Fuji 163/175/198', 'box', 460000],
    ['BUAH', 'Apel Hijau', 'box', 450000],
    ['BUAH', 'Jeruk Wogan s55/60', 'dus', 260000],
    ['BUAH', 'Jeruk Wogan s70/75', 'box', 255000],
    ['BUAH', 'Jeruk Wogan mini s55', 'box', 215000],
    ['BUAH', 'Jeruk Babby Wogan', 'box', 215000],
    ['BUAH', 'Jeruk Sunkis Navel', 'box', 380000],
    ['BUAH', 'Jeruk Afourer', 'box', 220000],
    ['BUAH', 'Santang', 'box', 230000],
    ['BUAH', 'Leci', 'krat', 310000],
    ['BUAH', 'Klengkeng Biru', 'krat', 600000],
    ['BUAH', 'Jeruk Siem (isi 10 up)', 'kg', 13000],
    ['BUAH', 'Apel manalagi (9-15 biji)', 'kg', 22000],
    ['BUAH', 'Salak', 'kg', 7500],
    ['BUAH', 'Semangka Merah (3kg up)', 'kg', 11000],
    ['BUAH', 'Semangka kuning (3kg up)', 'kg', 9000],
    ['BUAH', 'Melon putih (2kg up)', 'kg', 13000],
    ['BUAH', 'Melon Oren (2kg up)', 'kg', 14000],
    ['PISANG', 'Cavendish Grade A 100-106', 'ikat', 190000],
    ['PISANG', 'Cavendish Grade B 110-120', 'ikat', 180000],
    ['PISANG', 'Cavendish Grade C 130-140', 'ikat', 170000],
    ['PISANG', 'Berlin', 'biji', 500],
    ['SUSU', 'FF Plain', 'karton', 123000],
    ['SUSU', 'Kiddo plain', 'karton', 97000],
    ['SUSU', 'Indokids', 'karton', 133000]
  ];

  const existingByKey = new Map(
    db.prepare('SELECT id, kategori, nama_item FROM pricelist').all()
      .map(r => [`${r.kategori}__${r.nama_item}`, r.id])
  );

  const insertStmt = db.prepare('INSERT INTO pricelist (kategori, nama_item, satuan, harga) VALUES (?, ?, ?, ?)');
  const logStmt = db.prepare('INSERT INTO pricelist_price_log (pricelist_id, harga_lama, harga_baru, sumber) VALUES (?, ?, ?, ?)');
  const tx = db.transaction((rows) => {
    for (const row of rows) {
      const key = `${row[0]}__${row[1]}`;
      if (existingByKey.has(key)) continue;
      const result = insertStmt.run(row[0], row[1], row[2], row[3]);
      logStmt.run(result.lastInsertRowid, null, row[3], 'seed');
    }
  });
  tx(seed);
}
seedPricelistData();

// GET - Ambil semua stok
app.get('/api/stock', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM inventory ORDER BY created_at DESC').all();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET - Ambil satu stok by ID
app.get('/api/stock/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM inventory WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ success: false, error: 'Tidak ditemukan' });
    res.json({ success: true, data: row });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST - Tambah stok baru
app.post('/api/stock', (req, res) => {
  try {
    const { nama_barang, kode_barang, jumlah, satuan, kategori, keterangan, harga_beli, harga_jual } = req.body;
    if (!nama_barang || jumlah === undefined) {
      return res.status(400).json({
        success: false,
        error: 'nama_barang dan jumlah wajib diisi'
      });
    }
    
    // Auto-generate kode barang jika tidak diberikan
    let finalKodeBarang = kode_barang;
    if (!finalKodeBarang) {
      finalKodeBarang = generateKodeBarang(kategori);
    }
    
    const stmt = db.prepare(`
      INSERT INTO inventory (nama_barang, kode_barang, jumlah, satuan, kategori, keterangan, harga_beli, harga_jual)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      nama_barang,
      finalKodeBarang,
      Number(jumlah) || 0,
      satuan || 'pcs',
      kategori || null,
      keterangan || null,
      harga_beli != null ? Number(harga_beli) : null,
      harga_jual != null ? Number(harga_jual) : null
    );
    
    const newRow = db.prepare('SELECT * FROM inventory WHERE id = ?').get(result.lastInsertRowid);
    
    // Log transaksi: input stok awal
    logTransaksi(
      result.lastInsertRowid,
      'MASUK',
      Number(jumlah) || 0,
      0,
      Number(jumlah) || 0,
      harga_beli != null ? Number(harga_beli) : null,
      'Input stok awal'
    );
    
    res.status(201).json({ success: true, data: newRow });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT - Update stok
app.put('/api/stock/:id', (req, res) => {
  try {
    const { nama_barang, kode_barang, jumlah, satuan, kategori, keterangan, harga_beli, harga_jual } = req.body;
    const oldRow = db.prepare('SELECT * FROM inventory WHERE id = ?').get(req.params.id);
    if (!oldRow) return res.status(404).json({ success: false, error: 'Tidak ditemukan' });
    
    // Jika ada perubahan jumlah, catat di log
    if (jumlah != null && oldRow.jumlah !== Number(jumlah)) {
      const delta = Number(jumlah) - oldRow.jumlah;
      const tipTransaksi = delta > 0 ? 'MASUK' : 'KELUAR';
      logTransaksi(
        oldRow.id,
        tipTransaksi,
        Math.abs(delta),
        oldRow.jumlah,
        Number(jumlah),
        oldRow[tipTransaksi === 'MASUK' ? 'harga_beli' : 'harga_jual'],
        'Update stok dari dashboard'
      );
    }
    
    const stmt = db.prepare(`
      UPDATE inventory SET
        nama_barang = COALESCE(?, nama_barang),
        kode_barang = COALESCE(?, kode_barang),
        jumlah = COALESCE(?, jumlah),
        satuan = COALESCE(?, satuan),
        kategori = COALESCE(?, kategori),
        keterangan = COALESCE(?, keterangan),
        harga_beli = COALESCE(?, harga_beli),
        harga_jual = COALESCE(?, harga_jual)
      WHERE id = ?
    `);
    stmt.run(
      nama_barang,
      kode_barang,
      jumlah != null ? Number(jumlah) : undefined,
      satuan,
      kategori,
      keterangan,
      harga_beli != null ? Number(harga_beli) : undefined,
      harga_jual != null ? Number(harga_jual) : undefined,
      req.params.id
    );
    const row = db.prepare('SELECT * FROM inventory WHERE id = ?').get(req.params.id);
    res.json({ success: true, data: row });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE - Hapus stok
app.delete('/api/stock/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM inventory WHERE id = ?').get(req.params.id);
    if (!row) return res.status(404).json({ success: false, error: 'Tidak ditemukan' });
    
    // Log sebelum hapus
    logTransaksi(
      row.id,
      'HAPUS',
      row.jumlah,
      row.jumlah,
      0,
      null,
      'Stok dihapus dari sistem'
    );
    
    const result = db.prepare('DELETE FROM inventory WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Tidak ditemukan' });
    res.json({ success: true, message: 'Berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET - Ambil stok berdasarkan kode_barang (pertama yang cocok)
app.get('/api/stock/by-code/:kode', (req, res) => {
  try {
    const kode = req.params.kode;
    const row = db.prepare('SELECT * FROM inventory WHERE kode_barang = ? ORDER BY created_at DESC').get(kode);
    if (!row) return res.status(404).json({ success: false, error: 'Tidak ditemukan' });
    res.json({ success: true, data: row });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST - Sesuaikan (tambah/kurangi) jumlah stok berdasarkan id atau kode_barang
app.post('/api/stock/adjust', (req, res) => {
  try {
    const { id, kode_barang, delta } = req.body;
    if ((id == null && !kode_barang) || delta == null) {
      return res.status(400).json({
        success: false,
        error: 'delta dan (id atau kode_barang) wajib diisi'
      });
    }

    let row;
    if (id != null) {
      row = db.prepare('SELECT * FROM inventory WHERE id = ?').get(id);
    } else {
      row = db.prepare('SELECT * FROM inventory WHERE kode_barang = ? ORDER BY created_at DESC').get(kode_barang);
    }

    if (!row) {
      return res.status(404).json({ success: false, error: 'Data stok tidak ditemukan' });
    }

    const deltaNum = Number(delta) || 0;
    let newJumlah = row.jumlah + deltaNum;
    if (newJumlah < 0) newJumlah = 0;

    db.prepare('UPDATE inventory SET jumlah = ? WHERE id = ?').run(newJumlah, row.id);
    
    // Log transaksi
    const tipTransaksi = deltaNum > 0 ? 'MASUK' : 'KELUAR';
    logTransaksi(
      row.id,
      tipTransaksi,
      Math.abs(deltaNum),
      row.jumlah,
      newJumlah,
      tipTransaksi === 'MASUK' ? row.harga_beli : row.harga_jual,
      'Penyesuaian stok dari aplikasi'
    );
    
    const updated = db.prepare('SELECT * FROM inventory WHERE id = ?').get(row.id);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ====== API Log & Keuangan ======

// GET - Ambil log transaksi (filter tanggal, limit default 10)
app.get('/api/logs', (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const date = req.query.date ? String(req.query.date).trim() : null;
    let rows;
    if (date) {
      rows = db.prepare(`
        SELECT l.*, i.nama_barang, i.kode_barang
        FROM stock_log l
        LEFT JOIN inventory i ON l.stock_id = i.id
        WHERE date(l.created_at) = ?
        ORDER BY l.created_at DESC, l.id DESC
        LIMIT ?
      `).all(date, limit);
    } else {
      rows = db.prepare(`
        SELECT l.*, i.nama_barang, i.kode_barang
        FROM stock_log l
        LEFT JOIN inventory i ON l.stock_id = i.id
        ORDER BY l.created_at DESC, l.id DESC
        LIMIT ?
      `).all(limit);
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET - Ambil log untuk satu stock item
app.get('/api/stock/:id/logs', (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
    const date = req.query.date ? String(req.query.date).trim() : null;
    let rows;
    if (date) {
      rows = db.prepare(`
        SELECT l.*, i.nama_barang, i.kode_barang
        FROM stock_log l
        LEFT JOIN inventory i ON l.stock_id = i.id
        WHERE l.stock_id = ? AND date(l.created_at) = ?
        ORDER BY l.created_at DESC, l.id DESC
        LIMIT ?
      `).all(req.params.id, date, limit);
    } else {
      rows = db.prepare(`
        SELECT l.*, i.nama_barang, i.kode_barang
        FROM stock_log l
        LEFT JOIN inventory i ON l.stock_id = i.id
        WHERE l.stock_id = ?
        ORDER BY l.created_at DESC, l.id DESC
        LIMIT ?
      `).all(req.params.id, limit);
    }
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET - Financial Summary (Ringkasan Keuangan)
app.get('/api/financial-summary', (req, res) => {
  try {
    // Nilai stok di gudang (jumlah yang masih ada * harga_jual)
    const nilaiGudang = db.prepare(`
      SELECT 
        COALESCE(SUM(jumlah * harga_jual), 0) as total,
        COALESCE(SUM(jumlah), 0) as jml_item
      FROM inventory
      WHERE jumlah > 0
    `).get();
    
    // Nilai barang terjual (total dari log yang KELUAR * harga_jual saat itu)
    const nilaiTerjual = db.prepare(`
      SELECT 
        COALESCE(SUM(
          CASE 
            WHEN tipe_transaksi = 'KELUAR' THEN jumlah * harga_per_item
            ELSE 0
          END
        ), 0) as total,
        COALESCE(SUM(
          CASE 
            WHEN tipe_transaksi = 'KELUAR' THEN jumlah
            ELSE 0
          END
        ), 0) as jml_item
      FROM stock_log
    `).get();
    
    res.json({ 
      success: true, 
      data: {
        nilai_gudang: nilaiGudang.total || 0,
        jml_item_gudang: nilaiGudang.jml_item || 0,
        nilai_terjual: nilaiTerjual.total || 0,
        jml_item_terjual: nilaiTerjual.jml_item || 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ====== API kontak pemasok ======

// migrasi kolom barang jika belum ada
try { db.exec('ALTER TABLE contacts ADD COLUMN barang TEXT'); } catch (_) {}

// GET semua kontak
app.get('/api/contacts', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// POST kontak baru
app.post('/api/contacts', (req, res) => {
  try {
    const { nama, barang, telepon, email, catatan } = req.body;
    if (!nama) {
      return res.status(400).json({ success: false, error: 'Nama wajib diisi' });
    }
    const stmt = db.prepare(`
      INSERT INTO contacts (nama, barang, telepon, email, catatan)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      nama,
      barang || null,
      telepon || null,
      email || null,
      catatan || null
    );
    const row = db.prepare('SELECT * FROM contacts WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE kontak
app.delete('/api/contacts/:id', (req, res) => {
  try {
    const result = db.prepare('DELETE FROM contacts WHERE id = ?').run(req.params.id);
    if (result.changes === 0) return res.status(404).json({ success: false, error: 'Tidak ditemukan' });
    res.json({ success: true, message: 'Kontak dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ====== API pricelist ======

app.get('/api/pricelist', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT * FROM pricelist
      ORDER BY kategori ASC, nama_item ASC
    `).all();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/pricelist', (req, res) => {
  try {
    const { kategori, nama_item, satuan, harga, catatan } = req.body;
    if (!kategori || !nama_item || harga == null) {
      return res.status(400).json({ success: false, error: 'kategori, nama_item, harga wajib diisi' });
    }
    const insert = db.prepare(`
      INSERT INTO pricelist (kategori, nama_item, satuan, harga, catatan)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = insert.run(
      String(kategori).trim(),
      String(nama_item).trim(),
      satuan ? String(satuan).trim() : null,
      Number(harga) || 0,
      catatan ? String(catatan).trim() : null
    );
    db.prepare(`
      INSERT INTO pricelist_price_log (pricelist_id, harga_lama, harga_baru, sumber)
      VALUES (?, ?, ?, ?)
    `).run(result.lastInsertRowid, null, Number(harga) || 0, 'web/app add');
    const row = db.prepare('SELECT * FROM pricelist WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.put('/api/pricelist/:id/price', (req, res) => {
  try {
    const { harga, sumber } = req.body;
    if (harga == null) {
      return res.status(400).json({ success: false, error: 'harga wajib diisi' });
    }
    const old = db.prepare('SELECT * FROM pricelist WHERE id = ?').get(req.params.id);
    if (!old) return res.status(404).json({ success: false, error: 'Item pricelist tidak ditemukan' });

    const newHarga = Number(harga) || 0;
    db.prepare('UPDATE pricelist SET harga = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newHarga, req.params.id);
    db.prepare(`
      INSERT INTO pricelist_price_log (pricelist_id, harga_lama, harga_baru, sumber)
      VALUES (?, ?, ?, ?)
    `).run(req.params.id, old.harga, newHarga, sumber || 'web/app update');

    const row = db.prepare('SELECT * FROM pricelist WHERE id = ?').get(req.params.id);
    res.json({ success: true, data: row });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.delete('/api/pricelist/:id', (req, res) => {
  try {
    const old = db.prepare('SELECT * FROM pricelist WHERE id = ?').get(req.params.id);
    if (!old) return res.status(404).json({ success: false, error: 'Item pricelist tidak ditemukan' });
    db.prepare('DELETE FROM pricelist WHERE id = ?').run(req.params.id);
    db.prepare(`
      INSERT INTO pricelist_price_log (pricelist_id, harga_lama, harga_baru, sumber)
      VALUES (?, ?, ?, ?)
    `).run(req.params.id, old.harga, 0, 'delete');
    res.json({ success: true, message: 'Item pricelist dihapus' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/pricelist/logs', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT l.*, p.kategori, p.nama_item, p.satuan
      FROM pricelist_price_log l
      LEFT JOIN pricelist p ON p.id = l.pricelist_id
      ORDER BY l.created_at DESC, l.id DESC
      LIMIT 300
    `).all();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ====== API info update ======

app.get('/api/info-updates', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM info_updates ORDER BY created_at DESC, id DESC LIMIT 100').all();
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/info-updates', (req, res) => {
  try {
    const { judul, detail, kontak, tipe_barang } = req.body;
    if (!judul) return res.status(400).json({ success: false, error: 'judul wajib diisi' });
    const result = db.prepare(`
      INSERT INTO info_updates (judul, detail, kontak, tipe_barang)
      VALUES (?, ?, ?, ?)
    `).run(
      String(judul).trim(),
      detail ? String(detail).trim() : null,
      kontak ? String(kontak).trim() : null,
      tipe_barang ? String(tipe_barang).trim() : null
    );
    const row = db.prepare('SELECT * FROM info_updates WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: row });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server inventori aktif' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server inventori berjalan di http://0.0.0.0:${PORT}`);
  console.log(`Dari PC ini: http://localhost:${PORT}`);
  console.log('Pastikan firewall mengizinkan port', PORT);
});
