package com.example.data.repo

import android.util.Log
import com.google.firebase.Firebase
import com.google.firebase.auth.auth
import org.json.JSONArray
import org.json.JSONObject

object FirestoreErrorHandler {
    fun handleFirestoreError(
        exception: Throwable,
        operationType: String,
        path: String
    ) {
        val currentUser = try {
            Firebase.auth.currentUser
        } catch (_: Exception) {
            null
        }
        val payload = JSONObject().apply {
            put("error", exception.message ?: exception.javaClass.simpleName)
            put("operationType", operationType)
            put("path", path)
            put(
                "authInfo",
                JSONObject().apply {
                    put("userId", currentUser?.uid ?: JSONObject.NULL)
                    put("email", currentUser?.email ?: JSONObject.NULL)
                    put("emailVerified", currentUser?.isEmailVerified ?: false)
                    put("isAnonymous", currentUser?.isAnonymous ?: false)
                    val providers = JSONArray()
                    currentUser?.providerData?.forEach { info ->
                        providers.put(
                            JSONObject().apply {
                                put("providerId", info.providerId)
                                put("email", info.email ?: JSONObject.NULL)
                            }
                        )
                    }
                    put("providerInfo", providers)
                }
            )
        }
        Log.e("FirestoreError", payload.toString(), exception)
    }
}
