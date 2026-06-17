package com.example.inventorystock.util

import android.content.Context
import android.content.SharedPreferences

object Prefs {
    private const val NAME = "inventory_prefs"
    private const val KEY_SERVER_URL = "server_url"
    private const val DEFAULT_URL = "http://10.0.2.2:3000"

    private fun prefs(context: Context): SharedPreferences {
        return context.getSharedPreferences(NAME, Context.MODE_PRIVATE)
    }

    fun getServerUrl(context: Context): String {
        return prefs(context).getString(KEY_SERVER_URL, DEFAULT_URL) ?: DEFAULT_URL
    }

    fun setServerUrl(context: Context, url: String) {
        prefs(context).edit().putString(KEY_SERVER_URL, url).apply()
    }
}
