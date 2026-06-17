package com.example.inventorystock.data

import com.google.gson.annotations.SerializedName

data class StockItem(
    val id: Int? = null,
    @SerializedName("nama_barang") val namaBarang: String,
    @SerializedName("kode_barang") val kodeBarang: String? = null,
    val jumlah: Int,
    val satuan: String? = "pcs",
    val kategori: String? = null,
    val keterangan: String? = null,
    @SerializedName("harga_beli") val hargaBeli: Double? = null,
    @SerializedName("harga_jual") val hargaJual: Double? = null,
    @SerializedName("created_at") val createdAt: String? = null
)

data class StockRequest(
    @SerializedName("nama_barang") val namaBarang: String,
    @SerializedName("kode_barang") val kodeBarang: String? = null,
    val jumlah: Int,
    val satuan: String? = "pcs",
    val kategori: String? = null,
    val keterangan: String? = null,
    @SerializedName("harga_beli") val hargaBeli: Double? = null,
    @SerializedName("harga_jual") val hargaJual: Double? = null
)

data class AdjustRequest(
    val id: Int? = null,
    @SerializedName("kode_barang") val kodeBarang: String? = null,
    val delta: Int
)

data class StockLog(
    val id: Int? = null,
    @SerializedName("inventory_id") val inventoryId: Int? = null,
    @SerializedName("nama_barang") val namaBarang: String? = null,
    @SerializedName("kode_barang") val kodeBarang: String? = null,
    @SerializedName("jumlah_sebelum") val jumlahSebelum: Int? = null,
    @SerializedName("jumlah_sesudah") val jumlahSesudah: Int? = null,
    @SerializedName("harga_beli") val hargaBeli: Double? = null,
    @SerializedName("harga_jual") val hargaJual: Double? = null,
    val sumber: String? = null,
    @SerializedName("created_at") val createdAt: String? = null
)

data class ApiResponse<T>(
    val success: Boolean,
    val data: T? = null,
    val error: String? = null,
    val message: String? = null
)

