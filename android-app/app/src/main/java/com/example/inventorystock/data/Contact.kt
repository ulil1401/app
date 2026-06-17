package com.example.inventorystock.data

data class Contact(
    val id: Int? = null,
    val nama: String,
    val barang: String? = null,
    val telepon: String? = null,
    val email: String? = null,
    val catatan: String? = null,
    val created_at: String? = null
)