package com.example.inventorystock

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.example.inventorystock.api.RetrofitClient
import com.example.inventorystock.databinding.ActivitySettingsBinding
import com.example.inventorystock.util.Prefs

class SettingsActivity : AppCompatActivity() {
    private lateinit var binding: ActivitySettingsBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySettingsBinding.inflate(layoutInflater)
        setContentView(binding.root)
        supportActionBar?.setDisplayHomeAsUpEnabled(true)
        supportActionBar?.title = "Pengaturan"

        binding.etServerUrl.setText(Prefs.getServerUrl(this))

        binding.btnSimpanPengaturan.setOnClickListener {
            val url = binding.etServerUrl.text?.toString()?.trim() ?: ""
            if (url.isEmpty()) {
                binding.etServerUrl.error = "URL server wajib diisi"
                return@setOnClickListener
            }
            if (!url.startsWith("http://") && !url.startsWith("https://")) {
                binding.etServerUrl.error = "URL harus dimulai dengan http:// atau https://"
                return@setOnClickListener
            }
            Prefs.setServerUrl(this, url)
            RetrofitClient.setBaseUrl(url)
            Toast.makeText(this, "URL server disimpan", Toast.LENGTH_SHORT).show()
            finish()
        }
    }
}
