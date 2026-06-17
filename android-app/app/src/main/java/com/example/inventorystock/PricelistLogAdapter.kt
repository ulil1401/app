package com.example.inventorystock

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.example.inventorystock.data.PricelistPriceLog
import com.example.inventorystock.databinding.ItemPricelistLogBinding

class PricelistLogAdapter : ListAdapter<PricelistPriceLog, PricelistLogAdapter.VH>(Diff) {
    object Diff : DiffUtil.ItemCallback<PricelistPriceLog>() {
        override fun areItemsTheSame(oldItem: PricelistPriceLog, newItem: PricelistPriceLog): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: PricelistPriceLog, newItem: PricelistPriceLog): Boolean = oldItem == newItem
    }

    inner class VH(val binding: ItemPricelistLogBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
        val binding = ItemPricelistLogBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return VH(binding)
    }

    override fun onBindViewHolder(holder: VH, position: Int) {
        val item = getItem(position)
        with(holder.binding) {
            tvItem.text = "${item.kategori ?: "-"} - ${item.namaItem ?: "-"}"
            tvHarga.text = "Harga: ${item.hargaLama?.toInt() ?: 0} -> ${item.hargaBaru.toInt()}"
            tvSumber.text = "Sumber: ${item.sumber ?: "-"}"
            tvWaktu.text = item.createdAt ?: "-"
        }
    }
}

