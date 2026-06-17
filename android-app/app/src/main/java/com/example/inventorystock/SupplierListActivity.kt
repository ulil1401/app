package com.example.inventorystock

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import com.example.inventorystock.api.RetrofitClient
import com.example.inventorystock.data.Contact
import com.example.inventorystock.databinding.ActivitySupplierListBinding
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class SupplierListActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySupplierListBinding
    private lateinit var adapter: SupplierListAdapter

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySupplierListBinding.inflate(layoutInflater)
        setContentView(binding.root)

        supportActionBar?.setDisplayHomeAsUpEnabled(true)
        supportActionBar?.title = "Kontak Pemasok"

        adapter = SupplierListAdapter(onDelete = { deleteContact(it) })
        binding.rvKontak.layoutManager = LinearLayoutManager(this)
        binding.rvKontak.adapter = adapter

        binding.btnSimpanKontak.setOnClickListener { simpanKontak() }

        loadKontak()
    }

    override fun onSupportNavigateUp(): Boolean {
        finish()
        return true
    }

    private fun loadKontak() {
        CoroutineScope(Dispatchers.Main).launch {
            val list = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().getContacts()
                    if (r.isSuccessful) r.body()?.data ?: emptyList() else emptyList()
                } catch (_: Exception) {
                    emptyList()
                }
            }
            adapter.submitList(list)
        }
    }

    private fun simpanKontak() {
        val nama = binding.etNama.text?.toString()?.trim().orEmpty()
        val barang = binding.etBarang.text?.toString()?.trim().orEmpty()
        val telp = binding.etTelepon.text?.toString()?.trim().orEmpty()
        val email = binding.etEmail.text?.toString()?.trim().orEmpty()
        val catatan = binding.etCatatan.text?.toString()?.trim().orEmpty()

        if (nama.isEmpty()) {
            binding.etNama.error = "Nama wajib diisi"
            return
        }

        val body = Contact(
            nama = nama,
            barang = barang.ifBlank { null },
            telepon = telp.ifBlank { null },
            email = email.ifBlank { null },
            catatan = catatan.ifBlank { null }
        )

        CoroutineScope(Dispatchers.Main).launch {
            val ok = withContext(Dispatchers.IO) {
                try {
                    val r = RetrofitClient.getApi().addContact(body)
                    r.isSuccessful && r.body()?.success == true
                } catch (_: Exception) {
                    false
                }
            }
            if (ok) {
                binding.etNama.setText("")
                binding.etBarang.setText("")
                binding.etTelepon.setText("")
                binding.etEmail.setText("")
                binding.etCatatan.setText("")
                loadKontak()
            } else {
                Toast.makeText(this@SupplierListActivity, "Gagal menyimpan kontak", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun deleteContact(c: Contact) {
        val id = c.id ?: return
        AlertDialog.Builder(this)
            .setTitle("Hapus kontak")
            .setMessage("Hapus kontak '${c.nama}'?")
            .setPositiveButton("Hapus") { _, _ ->
                CoroutineScope(Dispatchers.Main).launch {
                    val ok = withContext(Dispatchers.IO) {
                        try {
                            val r = RetrofitClient.getApi().deleteContact(id)
                            r.isSuccessful && r.body()?.success != false
                        } catch (_: Exception) {
                            false
                        }
                    }
                    if (ok) {
                        loadKontak()
                    } else {
                        Toast.makeText(this@SupplierListActivity, "Gagal menghapus kontak", Toast.LENGTH_SHORT).show()
                    }
                }
            }
            .setNegativeButton("Batal", null)
            .show()
    }
}

