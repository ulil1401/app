package com.example.inventorystock

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.inventorystock.api.RetrofitClient
import com.example.inventorystock.data.PricelistCreateRequest
import com.example.inventorystock.data.PricelistUpdatePriceRequest
import com.example.inventorystock.databinding.ActivityPricelistBinding
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class PricelistActivity : AppCompatActivity() {
    private lateinit var binding: ActivityPricelistBinding
    private lateinit var pricelistAdapter: PricelistAdapter
    private lateinit var logAdapter: PricelistLogAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityPricelistBinding.inflate(layoutInflater)
        setContentView(binding.root)
        supportActionBar?.setDisplayHomeAsUpEnabled(true)
        supportActionBar?.title = "Pricelist"

        pricelistAdapter = PricelistAdapter { item, harga -> updateHarga(item.id, harga) }
        binding.rvPricelist.layoutManager = LinearLayoutManager(this)
        binding.rvPricelist.adapter = pricelistAdapter

        logAdapter = PricelistLogAdapter()
        binding.rvPriceLog.layoutManager = LinearLayoutManager(this)
        binding.rvPriceLog.adapter = logAdapter

        binding.btnSimpanItem.setOnClickListener { simpanItem() }
        binding.btnInfoUpdates.setOnClickListener {
            startActivity(Intent(this, InfoUpdatesActivity::class.java))
        }

        loadData()
    }

    override fun onSupportNavigateUp(): Boolean {
        finish()
        return true
    }

    private fun loadData() {
        CoroutineScope(Dispatchers.Main).launch {
            val pricelist = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().getPricelist()
                    if (r.isSuccessful) r.body()?.data ?: emptyList() else emptyList()
                } catch (_: Exception) { emptyList() }
            }
            val logs = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().getPricelistLogs()
                    if (r.isSuccessful) r.body()?.data ?: emptyList() else emptyList()
                } catch (_: Exception) { emptyList() }
            }
            pricelistAdapter.submitList(pricelist)
            logAdapter.submitList(logs)
        }
    }

    private fun simpanItem() {
        val kategori = binding.etKategori.text?.toString()?.trim().orEmpty()
        val nama = binding.etNamaItem.text?.toString()?.trim().orEmpty()
        val satuan = binding.etSatuan.text?.toString()?.trim().orEmpty()
        val harga = binding.etHarga.text?.toString()?.trim()?.toDoubleOrNull()
        val catatan = binding.etCatatan.text?.toString()?.trim().orEmpty()

        if (kategori.isEmpty() || nama.isEmpty() || harga == null || harga < 0) {
            Toast.makeText(this, "Kategori, nama, harga wajib valid", Toast.LENGTH_SHORT).show()
            return
        }
        val body = PricelistCreateRequest(kategori, nama, satuan.ifBlank { null }, harga, catatan.ifBlank { null })
        CoroutineScope(Dispatchers.Main).launch {
            val ok = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().addPricelist(body)
                    r.isSuccessful && r.body()?.success == true
                } catch (_: Exception) { false }
            }
            if (ok) {
                binding.etKategori.setText("")
                binding.etNamaItem.setText("")
                binding.etSatuan.setText("")
                binding.etHarga.setText("")
                binding.etCatatan.setText("")
                loadData()
            } else {
                Toast.makeText(this@PricelistActivity, "Gagal simpan item", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun updateHarga(id: Int, harga: Double) {
        CoroutineScope(Dispatchers.Main).launch {
            val ok = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().updatePricelistPrice(id, PricelistUpdatePriceRequest(harga))
                    r.isSuccessful && r.body()?.success == true
                } catch (_: Exception) { false }
            }
            if (ok) loadData() else Toast.makeText(this@PricelistActivity, "Gagal update harga", Toast.LENGTH_SHORT).show()
        }
    }
}

