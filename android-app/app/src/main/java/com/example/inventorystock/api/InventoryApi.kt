package com.example.inventorystock.api

import com.example.inventorystock.data.AdjustRequest
import com.example.inventorystock.data.ApiResponse
import com.example.inventorystock.data.Contact
import com.example.inventorystock.data.InfoUpdate
import com.example.inventorystock.data.PricelistCreateRequest
import com.example.inventorystock.data.PricelistItem
import com.example.inventorystock.data.PricelistPriceLog
import com.example.inventorystock.data.PricelistUpdatePriceRequest
import com.example.inventorystock.data.StockItem
import com.example.inventorystock.data.StockLog
import com.example.inventorystock.data.StockRequest
import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.DELETE
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.PUT
import retrofit2.http.Path
import retrofit2.http.Query

interface InventoryApi {

    // stok
    @GET("api/stock")
    suspend fun getStock(): Response<ApiResponse<List<StockItem>>>

    @POST("api/stock")
    suspend fun addStock(@Body body: StockRequest): Response<ApiResponse<StockItem>>

    @POST("api/stock/adjust")
    suspend fun adjustStock(@Body body: AdjustRequest): Response<ApiResponse<StockItem>>

    @DELETE("api/stock/{id}")
    suspend fun deleteStock(@Path("id") id: Int): Response<ApiResponse<Unit>>

    // kontak pemasok
    @GET("api/contacts")
    suspend fun getContacts(): Response<ApiResponse<List<Contact>>>

    @POST("api/contacts")
    suspend fun addContact(@Body body: Contact): Response<ApiResponse<Contact>>

    @DELETE("api/contacts/{id}")
    suspend fun deleteContact(@Path("id") id: Int): Response<ApiResponse<Unit>>

    // log stok
    @GET("api/logs")
    suspend fun getLogs(
        @Query("limit") limit: Int = 10,
        @Query("date") date: String? = null
    ): Response<ApiResponse<List<StockLog>>>

    // pricelist
    @GET("api/pricelist")
    suspend fun getPricelist(): Response<ApiResponse<List<PricelistItem>>>

    @POST("api/pricelist")
    suspend fun addPricelist(@Body body: PricelistCreateRequest): Response<ApiResponse<PricelistItem>>

    @PUT("api/pricelist/{id}/price")
    suspend fun updatePricelistPrice(
        @Path("id") id: Int,
        @Body body: PricelistUpdatePriceRequest
    ): Response<ApiResponse<PricelistItem>>

    @GET("api/pricelist/logs")
    suspend fun getPricelistLogs(): Response<ApiResponse<List<PricelistPriceLog>>>

    // information
    @GET("api/info-updates")
    suspend fun getInfoUpdates(): Response<ApiResponse<List<InfoUpdate>>>

    @POST("api/info-updates")
    suspend fun addInfoUpdate(@Body body: InfoUpdate): Response<ApiResponse<InfoUpdate>>

    // health check
    @GET("api/health")
    suspend fun health(): Response<ApiResponse<Any>>
}

