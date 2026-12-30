package com.example.ui.components

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.Toast
import com.example.data.util.TerralinkConstants

object ExternalActions {
    fun openUrl(context: Context, url: String) {
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
            context.startActivity(intent)
        } catch (_: Exception) {
            Toast.makeText(context, "Unable to open link on this device.", Toast.LENGTH_SHORT).show()
        }
    }

    fun openWhatsApp(
        context: Context,
        message: String = "Hello ${TerralinkConstants.APP_NAME}, I would like assistance with international jobs."
    ) {
        val encoded = Uri.encode(message)
        openUrl(context, "https://wa.me/${TerralinkConstants.CONTACT_WHATSAPP_NUMBER}?text=$encoded")
    }

    fun openEmail(
        context: Context,
        subject: String = "${TerralinkConstants.APP_NAME} – Enquiry",
        body: String = "Hello ${TerralinkConstants.APP_NAME} team,\n\n"
    ) {
        try {
            val intent = Intent(Intent.ACTION_SENDTO).apply {
                data = Uri.parse("mailto:${TerralinkConstants.CONTACT_EMAIL}")
                putExtra(Intent.EXTRA_SUBJECT, subject)
                putExtra(Intent.EXTRA_TEXT, body)
            }
            context.startActivity(intent)
        } catch (_: Exception) {
            Toast.makeText(context, "Email: ${TerralinkConstants.CONTACT_EMAIL}", Toast.LENGTH_LONG).show()
        }
    }

    fun openTelegram(context: Context) {
        openUrl(context, TerralinkConstants.CONTACT_TELEGRAM_URL)
    }

    fun dialPhone(context: Context) {
        try {
            val intent = Intent(Intent.ACTION_DIAL, Uri.parse("tel:${TerralinkConstants.CONTACT_PHONE_HREF}"))
            context.startActivity(intent)
        } catch (_: Exception) {
            Toast.makeText(context, "Phone: ${TerralinkConstants.CONTACT_PHONE_DISPLAY}", Toast.LENGTH_LONG).show()
        }
    }

    fun shareApp(context: Context) {
        val shareText = "${TerralinkConstants.APP_NAME} — Explore verified international job opportunities & employer hiring.\n${TerralinkConstants.SHARED_APP_URL}"
        val sendIntent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TITLE, TerralinkConstants.APP_NAME)
            putExtra(Intent.EXTRA_SUBJECT, TerralinkConstants.APP_NAME)
            putExtra(Intent.EXTRA_TEXT, shareText)
        }
        try {
            context.startActivity(Intent.createChooser(sendIntent, "Share ${TerralinkConstants.APP_NAME}"))
        } catch (_: Exception) {
            Toast.makeText(context, TerralinkConstants.SHARED_APP_URL, Toast.LENGTH_LONG).show()
        }
    }

    fun shareJob(context: Context, title: String, company: String, country: String) {
        val shareText = "$title at $company ($country) on ${TerralinkConstants.APP_NAME}\n${TerralinkConstants.SHARED_APP_URL}"
        val sendIntent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TITLE, TerralinkConstants.APP_NAME)
            putExtra(Intent.EXTRA_SUBJECT, "$title — ${TerralinkConstants.APP_NAME}")
            putExtra(Intent.EXTRA_TEXT, shareText)
        }
        try {
            context.startActivity(Intent.createChooser(sendIntent, "Share vacancy"))
        } catch (_: Exception) {
            Toast.makeText(context, shareText, Toast.LENGTH_LONG).show()
        }
    }
}
