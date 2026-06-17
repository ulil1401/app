package com.example.inventorystock

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.example.inventorystock.data.PricelistItem
import com.example.inventorystock.databinding.ItemPricelistBinding

class PricelistAdapter(
    private val onSavePrice: (PricelistItem, Double) -> Unit
) : ListAdapter<PricelistItem, PricelistAdapter.VH>(Diff) {

    object Diff : DiffUtil.ItemCallback<PricelistItem>() {
        override fun areItemsTheSame(oldItem: PricelistItem, newItem: PricelistItem): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: PricelistItem, newItem: PricelistItem): Boolean = oldItem == newItem
    }

    inner class VH(val binding: ItemPricelistBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
        val binding = ItemPricelistBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return VH(binding)
    }

    override fun onBindViewHolder(holder: VH, position: Int) {
        val item = getItem(position)
        with(holder.binding) {
            tvKategori.text = item.kategori
            tvNama.text = item.namaItem
            tvSatuan.text = item.satuan ?: "-"
            etHarga.setText(item.harga.toInt().toString())
            btnSaveHarga.setOnClickListener {
                val harga = etHarga.text?.toString()?.trim()?.toDoubleOrNull()
                if (harga != null && harga >= 0) onSavePrice(item, harga)
            }
        }
    }
}

