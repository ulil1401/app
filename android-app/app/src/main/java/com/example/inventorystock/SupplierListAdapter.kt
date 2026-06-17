package com.example.inventorystock

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.example.inventorystock.data.Contact
import com.example.inventorystock.databinding.ItemContactBinding

class SupplierListAdapter(
    private val onDelete: (Contact) -> Unit
) : ListAdapter<Contact, SupplierListAdapter.VH>(Diff) {

    object Diff : DiffUtil.ItemCallback<Contact>() {
        override fun areItemsTheSame(oldItem: Contact, newItem: Contact): Boolean =
            oldItem.id == newItem.id

        override fun areContentsTheSame(oldItem: Contact, newItem: Contact): Boolean =
            oldItem == newItem
    }

    inner class VH(val binding: ItemContactBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): VH {
        val inflater = LayoutInflater.from(parent.context)
        val binding = ItemContactBinding.inflate(inflater, parent, false)
        return VH(binding)
    }

    override fun onBindViewHolder(holder: VH, position: Int) {
        val item = getItem(position)
        with(holder.binding) {
            tvBarang.text = "Barang: ${item.barang ?: "-"}"
            tvNama.text = "Nama: ${item.nama}"
            val kontak = listOfNotNull(item.telepon, item.email).joinToString(" / ")
            tvKontak.text = "Kontak: ${if (kontak.isBlank()) "-" else kontak}"

            btnHapus.setOnClickListener { onDelete(item) }
        }
    }
}

