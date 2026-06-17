package com.example.inventorystock

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.example.inventorystock.data.InfoUpdate
import com.example.inventorystock.databinding.ItemInfoUpdateBinding

class InfoUpdateAdapter : ListAdapter<InfoUpdate, InfoUpdateAdapter.VH>(Diff) {
    object Diff : DiffUtil.ItemCallback<InfoUpdate>() {
        override fun areItemsTheSame(oldItem: InfoUpdate, newItem: InfoUpdate): Boolean = oldItem.id == newItem.id
        override fun areContentsTheSame(oldItem: InfoUpdate, newItem: InfoUpdate): Boolean = oldItem == newItem
    }

    inner class VH(val binding: ItemInfoUpdateBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
        val binding = ItemInfoUpdateBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return VH(binding)
    }

    override fun onBindViewHolder(holder: VH, position: Int) {
        val item = getItem(position)
        with(holder.binding) {
            tvJudul.text = item.judul
            tvMeta.text = "Tipe: ${item.tipeBarang ?: "-"} | Kontak: ${item.kontak ?: "-"}"
            tvDetail.text = item.detail ?: "-"
        }
    }
}

