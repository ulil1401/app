package com.example.inventorystock

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.example.inventorystock.api.RetrofitClient
import com.example.inventorystock.data.StockRequest
import com.example.inventorystock.databinding.ActivityInputStockBinding
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class InputStockActivity : AppCompatActivity() {
    private lateinit var binding: ActivityInputStockBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityInputStockBinding.inflate(layoutInflater)
        setContentView(binding.root)
        supportActionBar?.setDisplayHomeAsUpEnabled(true)
        supportActionBar?.title = "Input Stok"

        binding.btnSimpan.setOnClickListener { simpan() }
        binding.btnKontakPemasok.setOnClickListener {
            startActivity(Intent(this, SupplierListActivity::class.java))
        }
        binding.btnPricelist.setOnClickListener {
            startActivity(Intent(this, PricelistActivity::class.java))
        }
    }

    private fun simpan() {
        val namaBarang = binding.etNamaBarang.text?.toString()?.trim()
        val kodeBarang = binding.etKodeBarang.text?.toString()?.trim().takeIf { it?.isNotEmpty() == true }
        val jumlahStr = binding.etJumlah.text?.toString()?.trim()
        val satuan = binding.etSatuan.text?.toString()?.trim() ?: "pcs"
        val kategori = binding.etKategori.text?.toString()?.trim().takeIf { it?.isNotEmpty() == true }
        val keterangan = binding.etKeterangan.text?.toString()?.trim().takeIf { it?.isNotEmpty() == true }
        val hargaBeliStr = binding.etHargaBeli?.text?.toString()?.trim()
        val hargaJualStr = binding.etHargaJual?.text?.toString()?.trim()

        if (namaBarang.isNullOrEmpty()) {
            binding.etNamaBarang.error = "Nama barang wajib diisi"
            return
        }
        val jumlah = jumlahStr?.toIntOrNull() ?: 0
        if (jumlah < 0) {
            binding.etJumlah.error = "Jumlah tidak valid"
            return
        }

        val hargaBeli = hargaBeliStr?.toDoubleOrNull()
        val hargaJual = hargaJualStr?.toDoubleOrNull()

        binding.btnSimpan.isEnabled = false
        val body = StockRequest(
            namaBarang = namaBarang,
            kodeBarang = kodeBarang,
            jumlah = jumlah,
            satuan = satuan,
            kategori = kategori,
            keterangan = keterangan,
            hargaBeli = hargaBeli,
            hargaJual = hargaJual
        )

        CoroutineScope(Dispatchers.Main).launch {
            val result = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().addStock(body)
                    if (r.isSuccessful) r.body() else null
                } catch (e: Exception) {
                    null
                }
            }
            binding.btnSimpan.isEnabled = true
            if (result?.success == true) {
                Toast.makeText(this@InputStockActivity, "Stok berhasil disimpan", Toast.LENGTH_SHORT).show()
                AlertDialog.Builder(this@InputStockActivity)
                    .setMessage("Stok berhasil tersimpan ke server PC.")
                    .setPositiveButton("OK") { _, _ -> finish() }
                    .show()
            } else {
                Toast.makeText(this@InputStockActivity, "Gagal menyimpan. Periksa koneksi dan URL server.", Toast.LENGTH_LONG).show()
            }
        }
    }
}
