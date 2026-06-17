package com.example.inventorystock.api

import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object RetrofitClient {
    private var retrofit: Retrofit? = null
    private var baseUrl: String = "http://10.0.2.2:3000/" // default emulator -> localhost

    fun setBaseUrl(url: String) {
        var u = url.trim()
        if (u.isNotEmpty() && !u.endsWith("/")) u += "/"
        baseUrl = u
        retrofit = null
    }

    fun getBaseUrl(): String = baseUrl

    fun getApi(): InventoryApi {
        if (retrofit == null) {
            val client = OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(15, TimeUnit.SECONDS)
                .writeTimeout(15, TimeUnit.SECONDS)
                .apply {
                    val logging = HttpLoggingInterceptor().apply { level = HttpLoggingInterceptor.Level.BODY }
                    addInterceptor(logging)
                }
                .build()
            retrofit = Retrofit.Builder()
                .baseUrl(baseUrl)
                .client(client)
                .addConverterFactory(GsonConverterFactory.create())
                .build()
        }
        return retrofit!!.create(InventoryApi::class.java)
    }
}
