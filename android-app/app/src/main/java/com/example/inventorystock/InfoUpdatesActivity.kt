package com.example.inventorystock

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.inventorystock.api.RetrofitClient
import com.example.inventorystock.data.InfoUpdate
import com.example.inventorystock.databinding.ActivityInfoUpdatesBinding
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class InfoUpdatesActivity : AppCompatActivity() {
    private lateinit var binding: ActivityInfoUpdatesBinding
    private lateinit var adapter: InfoUpdateAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityInfoUpdatesBinding.inflate(layoutInflater)
        setContentView(binding.root)
        supportActionBar?.setDisplayHomeAsUpEnabled(true)
        supportActionBar?.title = "Information"

        adapter = InfoUpdateAdapter()
        binding.rvInfoUpdates.layoutManager = LinearLayoutManager(this)
        binding.rvInfoUpdates.adapter = adapter

        binding.btnSimpanInfo.setOnClickListener { simpanInfo() }
        loadInfo()
    }

    override fun onSupportNavigateUp(): Boolean {
        finish()
        return true
    }

    private fun loadInfo() {
        CoroutineScope(Dispatchers.Main).launch {
            val list = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().getInfoUpdates()
                    if (r.isSuccessful) r.body()?.data ?: emptyList() else emptyList()
                } catch (_: Exception) { emptyList() }
            }
            adapter.submitList(list)
        }
    }

    private fun simpanInfo() {
        val judul = binding.etJudul.text?.toString()?.trim().orEmpty()
        val detail = binding.etDetail.text?.toString()?.trim().orEmpty()
        val kontak = binding.etKontak.text?.toString()?.trim().orEmpty()
        val tipe = binding.etTipeBarang.text?.toString()?.trim().orEmpty()

        if (judul.isEmpty()) {
            binding.etJudul.error = "Judul wajib diisi"
            return
        }

        val body = InfoUpdate(
            judul = judul,
            detail = detail.ifBlank { null },
            kontak = kontak.ifBlank { null },
            tipeBarang = tipe.ifBlank { null }
        )

        CoroutineScope(Dispatchers.Main).launch {
            val ok = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().addInfoUpdate(body)
                    r.isSuccessful && r.body()?.success == true
                } catch (_: Exception) { false }
            }
            if (ok) {
                binding.etJudul.setText("")
                binding.etDetail.setText("")
                binding.etKontak.setText("")
                binding.etTipeBarang.setText("")
                loadInfo()
            } else {
                Toast.makeText(this@InfoUpdatesActivity, "Gagal simpan information", Toast.LENGTH_SHORT).show()
            }
        }
    }
}

