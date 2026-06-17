package com.example.inventorystock.data

import com.google.gson.annotations.SerializedName

data class PricelistItem(
    val id: Int,
    val kategori: String,
    @SerializedName("nama_item") val namaItem: String,
    val satuan: String? = null,
    val harga: Double,
    val catatan: String? = null,
    @SerializedName("created_at") val createdAt: String? = null,
    @SerializedName("updated_at") val updatedAt: String? = null
)

data class PricelistCreateRequest(
    val kategori: String,
    @SerializedName("nama_item") val namaItem: String,
    val satuan: String? = null,
    val harga: Double,
    val catatan: String? = null
)

data class PricelistUpdatePriceRequest(
    val harga: Double,
    val sumber: String? = "android update harga"
)

data class PricelistPriceLog(
    val id: Int,
    @SerializedName("pricelist_id") val pricelistId: Int,
    @SerializedName("harga_lama") val hargaLama: Double? = null,
    @SerializedName("harga_baru") val hargaBaru: Double,
    val sumber: String? = null,
    @SerializedName("created_at") val createdAt: String? = null,
    val kategori: String? = null,
    @SerializedName("nama_item") val namaItem: String? = null,
    val satuan: String? = null
)

data class InfoUpdate(
    val id: Int? = null,
    val judul: String,
    val detail: String? = null,
    val kontak: String? = null,
    @SerializedName("tipe_barang") val tipeBarang: String? = null,
    @SerializedName("created_at") val createdAt: String? = null
)

